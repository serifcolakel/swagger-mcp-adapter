// ============================================================
// LLM-Optimized Markdown Generator
// Converts parsed Swagger/OpenAPI specs into structured Markdown
// designed for consumption by Large Language Models
// ============================================================

import type {
  SwaggerSpec,
  ServiceEndpoint,
  GenerateConfig,
  SchemaObject,
  SpecSummary,
  ParsedParameter,
  ParsedRequestBody,
  ParsedResponse,
} from "./types";
import { resolveSchema } from "./parser";

// --- LLM Target Preambles ---

const LLM_PREAMBLES: Record<string, string> = {
  generic:
    "This document describes a REST API. Use it to understand the available endpoints, their parameters, request/response formats, and authentication requirements.",
  claude:
    "This is a structured API reference document. Each endpoint section contains complete information about the HTTP method, path, parameters, request body, and response format. Use this to make accurate API calls.",
  gpt: "Below is a comprehensive REST API documentation. It follows a consistent structure for each endpoint: method, path, parameters, request body, responses, and examples. Parse it to understand the API capabilities.",
  gemini:
    "This API documentation is formatted for easy parsing. Each endpoint is documented with its HTTP method, URL path, query/path parameters, request body schema, and response schemas with status codes.",
};

// --- Main Generator ---

export function generateMarkdown(
  spec: SwaggerSpec,
  endpoints: ServiceEndpoint[],
  config: GenerateConfig,
  summary?: SpecSummary
): string {
  const lines: string[] = [];

  // Header
  lines.push(`# ${spec.info.title}`);
  lines.push("");
  lines.push(
    `> **Version:** ${spec.info.version} | **Format:** ${
      spec.openapi ? `OpenAPI ${spec.openapi}` : `Swagger ${spec.swagger}`
    } | **Generated for LLM consumption**`
  );

  // Base URL
  const baseUrl = getBaseUrl(spec);
  if (baseUrl) {
    lines.push(`> **Base URL:** \`${baseUrl}\``);
  }

  lines.push("");

  // Description
  if (spec.info.description) {
    lines.push(spec.info.description);
    lines.push("");
  }

  // LLM Preamble
  const preamble = LLM_PREAMBLES[config.target] || LLM_PREAMBLES.generic;
  lines.push(`> ${preamble}`);
  lines.push("");

  // Quick Stats
  lines.push("## Quick Stats");
  lines.push("");
  lines.push(`| Metric | Value |`);
  lines.push(`|--------|-------|`);
  lines.push(`| Total Endpoints | ${endpoints.length} |`);
  if (summary) {
    lines.push(`| Tags/Groups | ${summary.tagCount} |`);
    lines.push(`| Data Models | ${summary.schemaCount} |`);
    lines.push(
      `| HTTP Methods | ${Object.entries(summary.methods)
        .map(([m, c]) => `${m}: ${c}`)
        .join(", ")} |`
    );
    lines.push(
      `| Authentication | ${summary.hasAuth ? "Required" : "None"} |`
    );
  }
  lines.push("");

  // Table of Contents
  if (config.sections.tableOfContents) {
    lines.push(...generateTableOfContents(spec, endpoints, config));
  }

  // Authentication
  if (config.sections.authentication) {
    lines.push(...generateAuthSection(spec));
  }

  // Data Models / Schemas
  if (config.sections.schemas && config.detailLevel !== "summary") {
    lines.push(...generateSchemasSection(spec, config));
  }

  // Endpoints
  lines.push("## Endpoints");
  lines.push("");

  if (config.detailLevel === "summary") {
    // Summary mode: just a table of all endpoints
    lines.push(...generateEndpointSummaryTable(endpoints));
  } else {
    // Detailed / Full mode: group by tag or list all
    const grouped = groupEndpointsByTag(endpoints);

    for (const [tag, tagEndpoints] of Object.entries(grouped)) {
      if (tag !== "__untagged__") {
        lines.push(`### ${tag}`);
        const tagInfo = spec.tags?.find((t) => t.name === tag);
        if (tagInfo?.description) {
          lines.push("");
          lines.push(tagInfo.description);
        }
        lines.push("");
      }

      for (const endpoint of tagEndpoints) {
        lines.push(
          ...generateEndpointSection(spec, endpoint, config)
        );
      }
    }
  }

  // Footer
  lines.push("---");
  lines.push("");
  lines.push(
    `*Generated at ${new Date().toISOString()} by Swagger to Markdown Generator*`
  );

  return lines.join("\n");
}

// --- Table of Contents ---

function generateTableOfContents(
  spec: SwaggerSpec,
  endpoints: ServiceEndpoint[],
  config: GenerateConfig
): string[] {
  const lines: string[] = [];
  lines.push("## Table of Contents");
  lines.push("");

  if (config.sections.authentication) {
    lines.push("- [Authentication](#authentication)");
  }
  if (config.sections.schemas && config.detailLevel !== "summary") {
    lines.push("- [Data Models](#data-models)");
  }
  lines.push("- [Endpoints](#endpoints)");

  const grouped = groupEndpointsByTag(endpoints);
  for (const [tag, tagEndpoints] of Object.entries(grouped)) {
    if (tag !== "__untagged__") {
      const anchor = tag.toLowerCase().replace(/\s+/g, "-");
      lines.push(`  - [${tag}](#${anchor})`);
    }
    for (const ep of tagEndpoints) {
      const label = `${ep.method} ${ep.path}`;
      const anchor = `${ep.method.toLowerCase()}-${ep.path
        .replace(/[{}\/]/g, "")
        .replace(/\s+/g, "-")}`;
      lines.push(
        `    - [${label}](#${anchor})${ep.deprecated ? " *(deprecated)*" : ""}`
      );
    }
  }

  lines.push("");
  return lines;
}

// --- Authentication Section ---

function generateAuthSection(spec: SwaggerSpec): string[] {
  const lines: string[] = [];
  const schemes = spec.components?.securitySchemes;

  lines.push("## Authentication");
  lines.push("");

  if (!schemes || Object.keys(schemes).length === 0) {
    lines.push(
      "This API does not define any authentication schemes. Endpoints may be publicly accessible or use custom authentication not documented in the spec."
    );
    lines.push("");
    return lines;
  }

  for (const [name, scheme] of Object.entries(schemes)) {
    lines.push(`### ${name}`);
    lines.push("");
    lines.push(`| Property | Value |`);
    lines.push(`|----------|-------|`);
    lines.push(`| Type | ${scheme.type} |`);

    if (scheme.scheme) lines.push(`| Scheme | ${scheme.scheme} |`);
    if (scheme.bearerFormat)
      lines.push(`| Bearer Format | ${scheme.bearerFormat} |`);
    if (scheme.in) lines.push(`| Location | ${scheme.in} |`);
    if (scheme.name) lines.push(`| Parameter Name | ${scheme.name} |`);
    if (scheme.openIdConnectUrl)
      lines.push(`| OpenID Connect URL | ${scheme.openIdConnectUrl} |`);

    lines.push("");

    if (scheme.description) {
      lines.push(scheme.description);
      lines.push("");
    }
  }

  // Global security requirements
  if (spec.security && spec.security.length > 0) {
    lines.push("### Global Security Requirements");
    lines.push("");
    lines.push(
      "The following security schemes are required for all endpoints unless overridden:"
    );
    lines.push("");
    for (const req of spec.security) {
      for (const [name, scopes] of Object.entries(req)) {
        if (scopes.length > 0) {
          lines.push(`- **${name}** (scopes: ${scopes.join(", ")})`);
        } else {
          lines.push(`- **${name}**`);
        }
      }
    }
    lines.push("");
  }

  return lines;
}

// --- Schemas Section ---

function generateSchemasSection(
  spec: SwaggerSpec,
  config: GenerateConfig
): string[] {
  const lines: string[] = [];
  const schemas = spec.components?.schemas || spec.definitions || {};

  if (Object.keys(schemas).length === 0) return lines;

  lines.push("## Data Models");
  lines.push("");

  for (const [name, schema] of Object.entries(schemas)) {
    const resolved = resolveSchema(spec, schema) || schema;
    lines.push(`### ${name}`);
    lines.push("");

    if (resolved.description) {
      lines.push(resolved.description);
      lines.push("");
    }

    if (resolved.type === "object" && resolved.properties) {
      lines.push(
        "| Field | Type | Required | Description |"
      );
      lines.push(
        "|-------|------|----------|-------------|"
      );

      for (const [fieldName, fieldSchema] of Object.entries(
        resolved.properties
      )) {
        const isRequired = resolved.required?.includes(fieldName) || false;
        const fieldType = getSchemaTypeString(fieldSchema);
        const desc = fieldSchema.description || "-";
        const constraints = getConstraints(fieldSchema);
        const fullDesc = constraints ? `${desc} ${constraints}` : desc;
        lines.push(
          `| \`${fieldName}\` | ${fieldType} | ${
            isRequired ? "Yes" : "No"
          } | ${fullDesc} |`
        );
      }
    } else if (resolved.enum) {
      lines.push(`**Type:** \`${resolved.type || "string"}\``);
      lines.push("");
      lines.push(
        `**Possible values:** ${resolved.enum
          .map((v) => `\`${v}\``)
          .join(", ")}`
      );
    } else {
      lines.push(`**Type:** \`${getSchemaTypeString(resolved)}\``);
    }

    lines.push("");

    // Example if available and in full mode
    if (config.detailLevel === "full" && resolved.example) {
      lines.push("**Example:**");
      lines.push("```json");
      lines.push(JSON.stringify(resolved.example, null, 2));
      lines.push("```");
      lines.push("");
    }
  }

  return lines;
}

// --- Endpoint Section ---

function generateEndpointSection(
  spec: SwaggerSpec,
  endpoint: ServiceEndpoint,
  config: GenerateConfig
): string[] {
  const lines: string[] = [];
  const headingPrefix = endpoint.tags?.length ? "####" : "###";

  lines.push(
    `${headingPrefix} ${endpoint.method} ${endpoint.path}`
  );
  lines.push("");

  // Deprecation warning
  if (endpoint.deprecated) {
    lines.push(
      "> **DEPRECATED:** This endpoint is deprecated and may be removed in a future version."
    );
    lines.push("");
  }

  // Summary & Description
  if (endpoint.summary) {
    lines.push(`**Summary:** ${endpoint.summary}`);
    lines.push("");
  }
  if (
    endpoint.description &&
    endpoint.description !== endpoint.summary
  ) {
    lines.push(endpoint.description);
    lines.push("");
  }

  // Operation ID
  if (endpoint.operationId) {
    lines.push(`**Operation ID:** \`${endpoint.operationId}\``);
    lines.push("");
  }

  // Parameters
  if (
    config.sections.parameters &&
    endpoint.parameters.length > 0
  ) {
    lines.push(
      ...generateParametersSection(endpoint.parameters, config)
    );
  }

  // Request Body
  if (config.sections.requestBody && endpoint.requestBody) {
    lines.push(
      ...generateRequestBodySection(
        spec,
        endpoint.requestBody,
        config
      )
    );
  }

  // Responses
  if (
    config.sections.responses &&
    Object.keys(endpoint.responses).length > 0
  ) {
    lines.push(
      ...generateResponsesSection(
        spec,
        endpoint.responses,
        config
      )
    );
  }

  // Example Usage
  if (config.sections.examples && config.detailLevel !== "summary") {
    lines.push(
      ...generateExampleUsage(spec, endpoint)
    );
  }

  lines.push("---");
  lines.push("");

  return lines;
}

// --- Parameters ---

function generateParametersSection(
  parameters: ParsedParameter[],
  config: GenerateConfig
): string[] {
  const lines: string[] = [];

  lines.push("**Parameters:**");
  lines.push("");
  lines.push(
    "| Name | Location | Type | Required | Description |"
  );
  lines.push(
    "|------|----------|------|----------|-------------|"
  );

  for (const param of parameters) {
    const type = param.schema
      ? getSchemaTypeString(param.schema)
      : "string";
    const desc = param.description || "-";
    const deprecated = param.deprecated ? " *(deprecated)*" : "";
    const constraints =
      config.detailLevel === "full" && param.schema
        ? getConstraints(param.schema)
        : "";
    const fullDesc = constraints
      ? `${desc}${deprecated} ${constraints}`
      : `${desc}${deprecated}`;

    lines.push(
      `| \`${param.name}\` | ${param.in} | \`${type}\` | ${
        param.required ? "Yes" : "No"
      } | ${fullDesc} |`
    );
  }

  lines.push("");
  return lines;
}

// --- Request Body ---

function generateRequestBodySection(
  spec: SwaggerSpec,
  requestBody: ParsedRequestBody,
  config: GenerateConfig
): string[] {
  const lines: string[] = [];

  lines.push("**Request Body:**");
  lines.push("");

  if (requestBody.description) {
    lines.push(requestBody.description);
    lines.push("");
  }

  lines.push(
    `- **Required:** ${requestBody.required ? "Yes" : "No"}`
  );
  lines.push(
    `- **Content Types:** ${Object.keys(requestBody.content).join(", ")}`
  );
  lines.push("");

  // Show schema for the first content type
  const firstContentType = Object.keys(requestBody.content)[0];
  const mediaType = requestBody.content[firstContentType];

  if (mediaType?.schema) {
    if (
      mediaType.schema.type === "object" &&
      mediaType.schema.properties
    ) {
      lines.push("| Field | Type | Required | Description |");
      lines.push("|-------|------|----------|-------------|");

      for (const [name, prop] of Object.entries(
        mediaType.schema.properties
      )) {
        const isRequired =
          mediaType.schema.required?.includes(name) || false;
        const type = getSchemaTypeString(prop);
        const desc = prop.description || "-";
        lines.push(
          `| \`${name}\` | \`${type}\` | ${
            isRequired ? "Yes" : "No"
          } | ${desc} |`
        );
      }
      lines.push("");
    }

    // JSON example
    if (config.detailLevel === "full") {
      const example =
        mediaType.example || generateSchemaExample(spec, mediaType.schema);
      if (example) {
        lines.push("**Example:**");
        lines.push(`\`\`\`json`);
        lines.push(JSON.stringify(example, null, 2));
        lines.push("```");
        lines.push("");
      }
    }
  }

  return lines;
}

// --- Responses ---

function generateResponsesSection(
  spec: SwaggerSpec,
  responses: Record<string, ParsedResponse>,
  config: GenerateConfig
): string[] {
  const lines: string[] = [];

  lines.push("**Responses:**");
  lines.push("");

  for (const [code, response] of Object.entries(responses)) {
    const statusLabel = getStatusLabel(code);
    lines.push(
      `**${code}** - ${response.description || statusLabel}`
    );
    lines.push("");

    if (response.content && config.detailLevel !== "summary") {
      for (const [contentType, media] of Object.entries(
        response.content
      )) {
        lines.push(`Content-Type: \`${contentType}\``);
        lines.push("");

        if (
          media.schema &&
          config.detailLevel === "full"
        ) {
          if (
            media.schema.type === "object" &&
            media.schema.properties
          ) {
            lines.push(
              "| Field | Type | Description |"
            );
            lines.push(
              "|-------|------|-------------|"
            );
            for (const [name, prop] of Object.entries(
              media.schema.properties
            )) {
              lines.push(
                `| \`${name}\` | \`${getSchemaTypeString(prop)}\` | ${
                  prop.description || "-"
                } |`
              );
            }
            lines.push("");
          } else if (media.schema.type === "array" && media.schema.items) {
            lines.push(`**Type:** Array of \`${getSchemaTypeString(media.schema.items)}\``);
            lines.push("");
          } else {
            lines.push(`**Type:** \`${getSchemaTypeString(media.schema)}\``);
            lines.push("");
          }

          const example = generateSchemaExample(spec, media.schema);
          if (example) {
            lines.push("```json");
            lines.push(JSON.stringify(example, null, 2));
            lines.push("```");
            lines.push("");
          }
        }
      }
    }
  }

  return lines;
}

// --- Example Usage ---

function generateExampleUsage(
  spec: SwaggerSpec,
  endpoint: ServiceEndpoint
): string[] {
  const lines: string[] = [];
  const baseUrl = getBaseUrl(spec) || "https://api.example.com";

  let url = baseUrl + endpoint.path;

  // Replace path parameters
  for (const param of endpoint.parameters) {
    if (param.in === "path") {
      const exampleVal =
        param.example || `{${param.name}}`;
      url = url.replace(`{${param.name}}`, String(exampleVal));
    }
  }

  // Query parameters
  const queryParams = endpoint.parameters.filter(
    (p) => p.in === "query"
  );
  if (queryParams.length > 0) {
    const qs = queryParams
      .map(
        (p) =>
          `${p.name}=${p.example || `<${p.name}>`}`
      )
      .join("&");
    url += `?${qs}`;
  }

  lines.push("**Example:**");
  lines.push("");
  lines.push("```javascript");
  lines.push(`// ${endpoint.method} ${endpoint.path}`);
  if (endpoint.summary) {
    lines.push(`// ${endpoint.summary}`);
  }
  lines.push("");
  lines.push(`const response = await fetch("${url}", {`);
  lines.push(`  method: "${endpoint.method}",`);

  // Headers
  const headers: string[] = [];
  if (
    endpoint.requestBody?.content &&
    Object.keys(endpoint.requestBody.content).includes(
      "application/json"
    )
  ) {
    headers.push(`    "Content-Type": "application/json"`);
  }
  headers.push(`    "Accept": "application/json"`);

  if (headers.length > 0) {
    lines.push(`  headers: {`);
    lines.push(headers.join(",\n"));
    lines.push(`  },`);
  }

  // Body
  if (
    endpoint.requestBody?.content?.["application/json"]
      ?.schema
  ) {
    const example = generateSchemaExample(
      spec,
      endpoint.requestBody.content["application/json"].schema
    );
    if (example) {
      lines.push(
        `  body: JSON.stringify(${JSON.stringify(example, null, 4).replace(/\n/g, "\n  ")}),`
      );
    }
  }

  lines.push("});");
  lines.push("");
  lines.push("const data = await response.json();");
  lines.push("```");
  lines.push("");

  return lines;
}

// --- Endpoint Summary Table ---

function generateEndpointSummaryTable(
  endpoints: ServiceEndpoint[]
): string[] {
  const lines: string[] = [];

  lines.push(
    "| Method | Path | Summary | Deprecated |"
  );
  lines.push(
    "|--------|------|---------|------------|"
  );

  for (const ep of endpoints) {
    lines.push(
      `| \`${ep.method}\` | \`${ep.path}\` | ${
        ep.summary || "-"
      } | ${ep.deprecated ? "Yes" : "No"} |`
    );
  }

  lines.push("");
  return lines;
}

// --- Helpers ---

function getBaseUrl(spec: SwaggerSpec): string | undefined {
  if (spec.servers && spec.servers.length > 0) {
    return spec.servers[0].url;
  }
  if (spec.host) {
    const scheme = spec.schemes?.[0] || "https";
    return `${scheme}://${spec.host}${spec.basePath || ""}`;
  }
  return undefined;
}

function groupEndpointsByTag(
  endpoints: ServiceEndpoint[]
): Record<string, ServiceEndpoint[]> {
  const groups: Record<string, ServiceEndpoint[]> = {};

  for (const ep of endpoints) {
    const tags =
      ep.tags && ep.tags.length > 0 ? ep.tags : ["__untagged__"];
    for (const tag of tags) {
      if (!groups[tag]) groups[tag] = [];
      groups[tag].push(ep);
    }
  }

  return groups;
}

function getSchemaTypeString(schema: SchemaObject): string {
  if (schema.$ref) {
    const refName = schema.$ref.split("/").pop() || "object";
    return refName;
  }

  if (schema.enum) {
    return `enum(${schema.enum.map((v) => String(v)).join("|")})`;
  }

  if (schema.type === "array" && schema.items) {
    return `${getSchemaTypeString(schema.items)}[]`;
  }

  if (schema.type === "object" && schema.additionalProperties) {
    if (typeof schema.additionalProperties === "object") {
      return `Record<string, ${getSchemaTypeString(schema.additionalProperties)}>`;
    }
    return "Record<string, any>";
  }

  const type = schema.type || "object";
  const format = schema.format ? ` (${schema.format})` : "";
  return `${type}${format}`;
}

function getConstraints(schema: SchemaObject): string {
  const parts: string[] = [];

  if (schema.minimum !== undefined)
    parts.push(`min: ${schema.minimum}`);
  if (schema.maximum !== undefined)
    parts.push(`max: ${schema.maximum}`);
  if (schema.minLength !== undefined)
    parts.push(`minLen: ${schema.minLength}`);
  if (schema.maxLength !== undefined)
    parts.push(`maxLen: ${schema.maxLength}`);
  if (schema.pattern) parts.push(`pattern: ${schema.pattern}`);
  if (schema.default !== undefined)
    parts.push(`default: ${JSON.stringify(schema.default)}`);

  return parts.length > 0 ? `[${parts.join(", ")}]` : "";
}

function generateSchemaExample(
  spec: SwaggerSpec,
  schema: SchemaObject | undefined,
  depth: number = 0
): unknown {
  if (!schema || depth > 5) return undefined;

  if (schema.example !== undefined) return schema.example;
  if (schema.default !== undefined) return schema.default;

  if (schema.$ref) {
    const resolved = resolveSchema(spec, schema);
    if (resolved) {
      return generateSchemaExample(spec, resolved, depth + 1);
    }
    return {};
  }

  if (schema.enum && schema.enum.length > 0) {
    return schema.enum[0];
  }

  switch (schema.type) {
    case "string":
      if (schema.format === "date-time")
        return "2024-01-15T10:30:00Z";
      if (schema.format === "date") return "2024-01-15";
      if (schema.format === "email") return "user@example.com";
      if (schema.format === "uri") return "https://example.com";
      if (schema.format === "uuid")
        return "550e8400-e29b-41d4-a716-446655440000";
      return "string";
    case "integer":
    case "number":
      return schema.minimum !== undefined ? schema.minimum : 0;
    case "boolean":
      return true;
    case "array":
      if (schema.items) {
        const itemExample = generateSchemaExample(
          spec,
          schema.items,
          depth + 1
        );
        return itemExample !== undefined ? [itemExample] : [];
      }
      return [];
    case "object":
      if (schema.properties) {
        const obj: Record<string, unknown> = {};
        for (const [key, propSchema] of Object.entries(
          schema.properties
        )) {
          const val = generateSchemaExample(
            spec,
            propSchema,
            depth + 1
          );
          if (val !== undefined) obj[key] = val;
        }
        return obj;
      }
      return {};
    default:
      return undefined;
  }
}

function getStatusLabel(code: string): string {
  const labels: Record<string, string> = {
    "200": "OK",
    "201": "Created",
    "204": "No Content",
    "301": "Moved Permanently",
    "302": "Found",
    "304": "Not Modified",
    "400": "Bad Request",
    "401": "Unauthorized",
    "403": "Forbidden",
    "404": "Not Found",
    "405": "Method Not Allowed",
    "409": "Conflict",
    "422": "Unprocessable Entity",
    "429": "Too Many Requests",
    "500": "Internal Server Error",
    "502": "Bad Gateway",
    "503": "Service Unavailable",
  };
  return labels[code] || "";
}
