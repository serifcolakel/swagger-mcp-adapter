import { SwaggerSpec } from "./loader.js";
import { logger } from "../utils/logger.js";

export interface ServiceEndpoint {
  id: string;
  path: string;
  method: string;
  summary?: string;
  description?: string;
  parameters: Parameter[];
  requestBody?: RequestBody;
  responses: Record<string, Response>;
}

export interface Parameter {
  name: string;
  in: "query" | "header" | "path" | "cookie";
  description?: string;
  required: boolean;
  schema: any;
}

export interface RequestBody {
  description?: string;
  content: Record<string, MediaType>;
  required?: boolean;
}

export interface MediaType {
  schema: any;
}

export interface Response {
  description: string;
  content?: Record<string, MediaType>;
}

interface OpenAPIOperation {
  summary?: string;
  description?: string;
  parameters?: any[];
  requestBody?: RequestBody;
  responses?: Record<string, Response>;
}

function generateServiceId(method: string, path: string): string {
  // Clean the path: remove leading slash, replace slashes with underscores,
  // remove curly braces from path parameters, and clean up multiple underscores
  const cleanPath = path
    .replace(/^\//, "") // Remove leading slash
    .replace(/\//g, "_") // Replace slashes with underscores
    .replace(/[{}]/g, "") // Remove curly braces
    .replace(/_+/g, "_") // Replace multiple underscores with single
    .replace(/^_|_$/g, ""); // Remove leading/trailing underscores

  // Create a readable service name
  const methodPrefix = method.toLowerCase();
  const pathSuffix = cleanPath || "root";

  return `${methodPrefix}_${pathSuffix}`;
}

export function parseEndpoints(spec: SwaggerSpec): ServiceEndpoint[] {
  const endpoints: ServiceEndpoint[] = [];

  for (const [path, pathItem] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (typeof operation === "object" && operation !== null) {
        const op = operation as OpenAPIOperation;
        const endpoint: ServiceEndpoint = {
          id: generateServiceId(method, path),
          path,
          method: method.toUpperCase(),
          summary: op.summary,
          description: op.description,
          parameters: (op.parameters || []).map((param: any) => ({
            name: param.name,
            in: param.in,
            description: param.description,
            required: param.required || false,
            schema: param.schema,
          })),
          requestBody: op.requestBody,
          responses: op.responses || {},
        };

        endpoints.push(endpoint);
      }
    }
  }

  logger.info({ count: endpoints.length }, "Parsed endpoints");
  return endpoints;
}

export function getEndpointById(
  endpoints: ServiceEndpoint[],
  id: string
): ServiceEndpoint | undefined {
  return endpoints.find((endpoint) => endpoint.id === id);
}
