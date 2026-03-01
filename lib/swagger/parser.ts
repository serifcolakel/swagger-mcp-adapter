// ============================================================
// Swagger/OpenAPI Parser - Browser Compatible
// Adapted from src/swagger/parser.ts, removing Node.js deps
// ============================================================

import YAML from "yaml";
import type {
  SwaggerSpec,
  ServiceEndpoint,
  ParsedParameter,
  ParsedRequestBody,
  ParsedResponse,
  SpecSummary,
  ParseResult,
  OpenAPIOperation,
  ParameterObject,
  SchemaObject,
} from "./types";

/**
 * Generates a unique, human-readable service ID from the HTTP method and path.
 * Example: "GET /users/{id}" -> "get_users_id"
 */
function generateServiceId(method: string, path: string): string {
  const cleanPath = path
    .replace(/^\//, "")
    .replace(/\//g, "_")
    .replace(/[{}]/g, "")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");

  return `${method.toLowerCase()}_${cleanPath || "root"}`;
}

/**
 * Resolves a $ref reference within the spec.
 * Supports both OpenAPI 3.x (#/components/schemas/...) and
 * Swagger 2.0 (#/definitions/...) style references.
 */
export function resolveRef(
  spec: SwaggerSpec,
  ref: string
): SchemaObject | undefined {
  if (!ref || !ref.startsWith("#/")) return undefined;

  const parts = ref.replace("#/", "").split("/");
  let current: Record<string, unknown> = spec as unknown as Record<
    string,
    unknown
  >;

  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = current[part] as Record<string, unknown>;
    } else {
      return undefined;
    }
  }

  return current as unknown as SchemaObject;
}

/**
 * Resolves all $ref references in a schema object recursively.
 * Prevents infinite loops with a depth limit.
 */
export function resolveSchema(
  spec: SwaggerSpec,
  schema: SchemaObject | undefined,
  depth: number = 0
): SchemaObject | undefined {
  if (!schema || depth > 10) return schema;

  if (schema.$ref) {
    const resolved = resolveRef(spec, schema.$ref);
    if (resolved) {
      return resolveSchema(spec, resolved, depth + 1);
    }
    return { type: "object", description: `Reference: ${schema.$ref}` };
  }

  // Resolve allOf, oneOf, anyOf
  if (schema.allOf) {
    const merged: SchemaObject = { type: "object", properties: {} };
    const requiredFields: string[] = [];
    for (const sub of schema.allOf) {
      const resolved = resolveSchema(spec, sub, depth + 1);
      if (resolved?.properties) {
        merged.properties = { ...merged.properties, ...resolved.properties };
      }
      if (resolved?.required) {
        requiredFields.push(...resolved.required);
      }
    }
    if (requiredFields.length > 0) merged.required = requiredFields;
    return merged;
  }

  if (schema.oneOf || schema.anyOf) {
    const variants = schema.oneOf || schema.anyOf;
    if (variants && variants.length > 0) {
      return resolveSchema(spec, variants[0], depth + 1);
    }
  }

  // Resolve nested properties
  if (schema.properties) {
    const resolvedProps: Record<string, SchemaObject> = {};
    for (const [key, propSchema] of Object.entries(schema.properties)) {
      resolvedProps[key] =
        resolveSchema(spec, propSchema, depth + 1) || propSchema;
    }
    return { ...schema, properties: resolvedProps };
  }

  // Resolve array items
  if (schema.items) {
    return {
      ...schema,
      items: resolveSchema(spec, schema.items, depth + 1) || schema.items,
    };
  }

  return schema;
}

/**
 * Parses raw Swagger/OpenAPI content (JSON or YAML string) into a SwaggerSpec.
 */
export function parseSwaggerContent(content: string): SwaggerSpec {
  const trimmed = content.trim();

  // Try JSON first
  if (trimmed.startsWith("{")) {
    try {
      return JSON.parse(trimmed) as SwaggerSpec;
    } catch {
      // Fall through to YAML
    }
  }

  // Try YAML
  try {
    return YAML.parse(trimmed) as SwaggerSpec;
  } catch {
    throw new Error(
      "Dosya formati taninmiyor. Lutfen gecerli bir JSON veya YAML dosyasi yukleyin."
    );
  }
}

/**
 * Fetches a Swagger spec from a remote URL.
 */
export async function fetchSwaggerSpec(url: string): Promise<string> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Swagger spec indirilemedi: ${response.status} ${response.statusText}`
    );
  }

  return response.text();
}

/**
 * Parses all endpoints from a SwaggerSpec into ServiceEndpoint array.
 */
export function parseEndpoints(spec: SwaggerSpec): ServiceEndpoint[] {
  const endpoints: ServiceEndpoint[] = [];
  const httpMethods = [
    "get",
    "post",
    "put",
    "delete",
    "patch",
    "options",
    "head",
  ];

  for (const [path, pathItem] of Object.entries(spec.paths)) {
    // Collect path-level parameters
    const pathParams: ParameterObject[] = Array.isArray(
      pathItem.parameters
    )
      ? (pathItem.parameters as ParameterObject[])
      : [];

    for (const [method, operation] of Object.entries(pathItem)) {
      if (!httpMethods.includes(method.toLowerCase())) continue;
      if (typeof operation !== "object" || operation === null) continue;

      const op = operation as OpenAPIOperation;

      // Merge path-level params with operation-level params
      const operationParams = (op.parameters || []) as ParameterObject[];
      const mergedParams = [...pathParams];

      for (const param of operationParams) {
        const existingIndex = mergedParams.findIndex(
          (p) => p.name === param.name && p.in === param.in
        );
        if (existingIndex >= 0) {
          mergedParams[existingIndex] = param; // Operation-level overrides
        } else {
          mergedParams.push(param);
        }
      }

      const parsedParams: ParsedParameter[] = mergedParams.map((param) => ({
        name: param.name,
        in: param.in,
        description: param.description,
        required: param.required || param.in === "path",
        deprecated: param.deprecated,
        schema: param.schema ? resolveSchema(spec, param.schema) : undefined,
        example: param.example,
      }));

      let parsedRequestBody: ParsedRequestBody | undefined;
      if (op.requestBody) {
        const rb = op.requestBody;
        const parsedContent: Record<
          string,
          { schema?: SchemaObject; example?: unknown }
        > = {};
        for (const [contentType, mediaType] of Object.entries(
          rb.content || {}
        )) {
          parsedContent[contentType] = {
            schema: mediaType.schema
              ? resolveSchema(spec, mediaType.schema)
              : undefined,
            example: mediaType.example,
          };
        }
        parsedRequestBody = {
          description: rb.description,
          content: parsedContent,
          required: rb.required,
        };
      }

      const parsedResponses: Record<string, ParsedResponse> = {};
      if (op.responses) {
        for (const [code, response] of Object.entries(op.responses)) {
          const parsedContent: Record<string, { schema?: SchemaObject }> = {};
          if (response.content) {
            for (const [contentType, mediaType] of Object.entries(
              response.content
            )) {
              parsedContent[contentType] = {
                schema: mediaType.schema
                  ? resolveSchema(spec, mediaType.schema)
                  : undefined,
              };
            }
          }
          parsedResponses[code] = {
            description: response.description || "",
            content: Object.keys(parsedContent).length > 0 ? parsedContent : undefined,
            headers: response.headers,
          };
        }
      }

      endpoints.push({
        id: op.operationId || generateServiceId(method, path),
        path,
        method: method.toUpperCase(),
        summary: op.summary,
        description: op.description,
        operationId: op.operationId,
        tags: op.tags,
        deprecated: op.deprecated,
        parameters: parsedParams,
        requestBody: parsedRequestBody,
        responses: parsedResponses,
        security: op.security,
      });
    }
  }

  return endpoints;
}

/**
 * Generates a summary of the parsed spec.
 */
export function generateSpecSummary(
  spec: SwaggerSpec,
  endpoints: ServiceEndpoint[]
): SpecSummary {
  const methods: Record<string, number> = {};
  const allTags = new Set<string>();

  for (const ep of endpoints) {
    methods[ep.method] = (methods[ep.method] || 0) + 1;
    if (ep.tags) {
      ep.tags.forEach((t) => allTags.add(t));
    }
  }

  const schemas =
    spec.components?.schemas || spec.definitions || {};
  const schemaCount = Object.keys(schemas).length;

  const hasAuth = !!(
    spec.components?.securitySchemes ||
    spec.security?.length
  );

  let specVersion = "unknown";
  if (spec.openapi) {
    specVersion = `openapi-${spec.openapi}`;
  } else if (spec.swagger) {
    specVersion = `swagger-${spec.swagger}`;
  }

  const servers: string[] = [];
  if (spec.servers) {
    spec.servers.forEach((s) => servers.push(s.url));
  } else if (spec.host) {
    const scheme = spec.schemes?.[0] || "https";
    servers.push(`${scheme}://${spec.host}${spec.basePath || ""}`);
  }

  return {
    title: spec.info.title,
    version: spec.info.version,
    description: spec.info.description,
    endpointCount: endpoints.length,
    tagCount: allTags.size,
    schemaCount,
    tags: Array.from(allTags),
    methods,
    hasAuth,
    specVersion,
    servers,
  };
}

/**
 * Full parse pipeline: content string -> ParseResult
 */
export function parseSwagger(content: string): ParseResult {
  const spec = parseSwaggerContent(content);
  const endpoints = parseEndpoints(spec);
  const summary = generateSpecSummary(spec, endpoints);

  return { spec, endpoints, summary };
}

/**
 * Full parse pipeline from URL: fetch + parse
 */
export async function parseSwaggerFromUrl(url: string): Promise<ParseResult> {
  const content = await fetchSwaggerSpec(url);
  return parseSwagger(content);
}
