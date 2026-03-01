// ============================================================
// Swagger/OpenAPI Type Definitions
// Browser-compatible types for parsing and generating markdown
// ============================================================

// --- OpenAPI / Swagger Spec Types ---

export interface SwaggerSpec {
  openapi?: string;
  swagger?: string;
  info: {
    title: string;
    version: string;
    description?: string;
    contact?: {
      name?: string;
      url?: string;
      email?: string;
    };
    license?: {
      name?: string;
      url?: string;
    };
  };
  paths: Record<string, Record<string, OpenAPIOperation | ParameterObject[]>>;
  components?: {
    schemas?: Record<string, SchemaObject>;
    securitySchemes?: Record<string, SecurityScheme>;
    parameters?: Record<string, ParameterObject>;
  };
  definitions?: Record<string, SchemaObject>;
  servers?: Array<{
    url: string;
    description?: string;
  }>;
  host?: string;
  basePath?: string;
  schemes?: string[];
  tags?: Array<{
    name: string;
    description?: string;
  }>;
  security?: Array<Record<string, string[]>>;
}

export interface OpenAPIOperation {
  summary?: string;
  description?: string;
  operationId?: string;
  tags?: string[];
  parameters?: ParameterObject[];
  requestBody?: RequestBodyObject;
  responses?: Record<string, ResponseObject>;
  security?: Array<Record<string, string[]>>;
  deprecated?: boolean;
}

export interface ParameterObject {
  name: string;
  in: "query" | "header" | "path" | "cookie";
  description?: string;
  required?: boolean;
  deprecated?: boolean;
  schema?: SchemaObject;
  example?: unknown;
}

export interface RequestBodyObject {
  description?: string;
  content: Record<string, MediaTypeObject>;
  required?: boolean;
}

export interface MediaTypeObject {
  schema?: SchemaObject;
  example?: unknown;
  examples?: Record<string, { value: unknown }>;
}

export interface ResponseObject {
  description: string;
  content?: Record<string, MediaTypeObject>;
  headers?: Record<string, { description?: string; schema?: SchemaObject }>;
}

export interface SchemaObject {
  type?: string;
  format?: string;
  description?: string;
  title?: string;
  properties?: Record<string, SchemaObject>;
  items?: SchemaObject;
  required?: string[];
  enum?: unknown[];
  example?: unknown;
  default?: unknown;
  $ref?: string;
  allOf?: SchemaObject[];
  oneOf?: SchemaObject[];
  anyOf?: SchemaObject[];
  nullable?: boolean;
  readOnly?: boolean;
  writeOnly?: boolean;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  additionalProperties?: boolean | SchemaObject;
}

export interface SecurityScheme {
  type: string;
  description?: string;
  name?: string;
  in?: string;
  scheme?: string;
  bearerFormat?: string;
  flows?: Record<string, unknown>;
  openIdConnectUrl?: string;
}

// --- Parsed Endpoint Types ---

export interface ServiceEndpoint {
  id: string;
  path: string;
  method: string;
  summary?: string;
  description?: string;
  operationId?: string;
  tags?: string[];
  deprecated?: boolean;
  parameters: ParsedParameter[];
  requestBody?: ParsedRequestBody;
  responses: Record<string, ParsedResponse>;
  security?: Array<Record<string, string[]>>;
}

export interface ParsedParameter {
  name: string;
  in: "query" | "header" | "path" | "cookie";
  description?: string;
  required: boolean;
  deprecated?: boolean;
  schema?: SchemaObject;
  example?: unknown;
}

export interface ParsedRequestBody {
  description?: string;
  content: Record<string, { schema?: SchemaObject; example?: unknown }>;
  required?: boolean;
}

export interface ParsedResponse {
  description: string;
  content?: Record<string, { schema?: SchemaObject }>;
  headers?: Record<string, { description?: string; schema?: SchemaObject }>;
}

// --- Spec Summary ---

export interface SpecSummary {
  title: string;
  version: string;
  description?: string;
  endpointCount: number;
  tagCount: number;
  schemaCount: number;
  tags: string[];
  methods: Record<string, number>;
  hasAuth: boolean;
  specVersion: string;
  servers: string[];
}

// --- Generation Config ---

export type LLMTarget = "generic" | "claude" | "gpt" | "gemini";
export type DetailLevel = "summary" | "detailed" | "full";

export interface GenerateConfig {
  target: LLMTarget;
  detailLevel: DetailLevel;
  sections: {
    authentication: boolean;
    parameters: boolean;
    requestBody: boolean;
    responses: boolean;
    examples: boolean;
    schemas: boolean;
    tableOfContents: boolean;
  };
}

export const DEFAULT_CONFIG: GenerateConfig = {
  target: "generic",
  detailLevel: "detailed",
  sections: {
    authentication: true,
    parameters: true,
    requestBody: true,
    responses: true,
    examples: true,
    schemas: true,
    tableOfContents: true,
  },
};

// --- History Types ---

export interface HistoryEntry {
  id: string;
  timestamp: number;
  specTitle: string;
  specVersion: string;
  endpointCount: number;
  source: "url" | "file";
  sourceValue: string;
  markdown: string;
  config: GenerateConfig;
  schemaCount?: number;
  tags?: string[];
}

// --- Parse Result ---

export interface ParseResult {
  spec: SwaggerSpec;
  endpoints: ServiceEndpoint[];
  summary: SpecSummary;
}
