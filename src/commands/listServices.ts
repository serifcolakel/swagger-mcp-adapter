import { loadSwaggerSpec } from "../swagger/loader.js";
import { parseEndpoints } from "../swagger/parser.js";
import { specCache } from "../swagger/cache.js";
import { logger } from "../utils/logger.js";

export async function listServices(swaggerUrl: string) {
  try {
    // Check cache first
    if (specCache.has(swaggerUrl)) {
      const cached = specCache.get(swaggerUrl);
      if (cached) {
        logger.info({ swaggerUrl }, "Using cached services");
        return formatSimpleServicesResponse(
          cached.endpoints,
          cached.spec,
          "cached spec"
        );
      }
    }

    // Load from URL if not cached
    const spec = await loadSwaggerSpec(swaggerUrl);
    const endpoints = parseEndpoints(spec);

    return formatSimpleServicesResponse(
      endpoints,
      spec,
      `${spec.info.title} (${spec.info.version})`
    );
  } catch (error) {
    logger.error({ error, swaggerUrl }, "Failed to list services");
    return {
      content: [
        {
          type: "text",
          text: `Error: Failed to list services from ${swaggerUrl} - ${error}`,
        },
      ],
      isError: true,
    };
  }
}

function formatSimpleServicesResponse(
  endpoints: any[],
  spec: any,
  source: string
): any {
  const services = endpoints.map((endpoint) => ({
    id: endpoint.id,
    method: endpoint.method.toUpperCase(),
    path: endpoint.path,
    summary: endpoint.summary || "No summary available",
    description: endpoint.description || "No description available",
  }));

  const formattedText =
    `Available API services from ${source}:\n\n` +
    services
      .map(
        (service) =>
          `**Service ID:** ${service.id}\n` +
          `**Method:** ${service.method}\n` +
          `**Path:** ${service.path}\n` +
          `${service.summary ? `**Summary:** ${service.summary}\n` : ""}` +
          `${
            service.description
              ? `**Description:** ${service.description}\n`
              : ""
          }`
      )
      .join("\n---\n\n");

  return {
    content: [
      {
        type: "text",
        text: formattedText,
      },
    ],
  };
}
