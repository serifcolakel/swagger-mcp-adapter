import fs from "fs/promises";
import path from "path";
import YAML from "yaml";
import { logger } from "../utils/logger.js";
import { loadConfig } from "../config.js";
import { specCache } from "./cache.js";
import { parseEndpoints } from "./parser.js";

export interface SwaggerSpec {
  // OpenAPI 3.0 fields
  openapi?: string;
  // Swagger 2.0 fields
  swagger?: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  paths: Record<string, any>;
  // OpenAPI 3.0 components
  components?: {
    schemas?: Record<string, any>;
  };
  // Swagger 2.0 definitions
  definitions?: Record<string, any>;
  // Swagger 2.0 specific fields
  host?: string;
  basePath?: string;
  schemes?: string[];
}

export async function loadSwaggerSpec(
  swaggerUrl?: string
): Promise<SwaggerSpec> {
  const config = loadConfig();
  const specPath = swaggerUrl || config.swaggerPath;

  // Check cache first for URLs
  if (swaggerUrl && specCache.has(swaggerUrl)) {
    const cached = specCache.get(swaggerUrl);
    if (cached) {
      logger.info({ url: swaggerUrl }, "Using cached Swagger specification");
      return cached.spec;
    }
  }

  try {
    logger.info({ path: specPath }, "Loading Swagger specification");

    // Check if it's a URL or file path
    const isUrl =
      specPath.startsWith("http://") || specPath.startsWith("https://");

    let content: string;
    if (isUrl) {
      // For URLs, we'll use a simple fetch approach for now
      const response = await fetch(specPath);
      if (!response.ok) {
        throw new Error(`Failed to fetch swagger spec: ${response.statusText}`);
      }
      content = await response.text();
    } else {
      // For files, read from filesystem
      content = await fs.readFile(specPath, "utf-8");
    }

    // Parse JSON or YAML
    const fileExt = path.extname(specPath).toLowerCase();
    let spec: SwaggerSpec;

    if (
      fileExt === ".yaml" ||
      fileExt === ".yml" ||
      content.trim().startsWith("---")
    ) {
      spec = YAML.parse(content) as SwaggerSpec;
    } else {
      spec = JSON.parse(content) as SwaggerSpec;
    }

    logger.info(
      {
        title: spec.info.title,
        version: spec.info.version,
      },
      "Swagger specification loaded successfully"
    );

    // Cache the spec and parsed endpoints if it's a URL
    if (swaggerUrl) {
      const endpoints = parseEndpoints(spec);
      specCache.set(swaggerUrl, spec, endpoints);
    }

    return spec;
  } catch (error) {
    logger.error(
      {
        error,
        path: specPath,
      },
      "Failed to load Swagger specification"
    );
    throw new Error(`Failed to load Swagger spec: ${error}`);
  }
}

export async function generateTypes(spec: SwaggerSpec): Promise<string> {
  // TODO: Implement TypeScript type generation from OpenAPI spec
  logger.info("Type generation not yet implemented");
  return "// TODO: Generate types from OpenAPI spec";
}
