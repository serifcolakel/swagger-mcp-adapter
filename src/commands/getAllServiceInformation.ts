import { loadSwaggerSpec } from "../swagger/loader.js";
import { parseEndpoints } from "../swagger/parser.js";
import { specCache } from "../swagger/cache.js";
import { logger } from "../utils/logger.js";

export async function getAllServiceInformation(swaggerUrl: string) {
  try {
    // Check cache first
    if (specCache.has(swaggerUrl)) {
      const cached = specCache.get(swaggerUrl);
      if (cached) {
        logger.info(
          { swaggerUrl },
          "Using cached services for detailed information"
        );
        return formatDetailedServicesResponse(
          cached.endpoints,
          cached.spec,
          "cached spec"
        );
      }
    }

    // Load from URL if not cached
    const spec = await loadSwaggerSpec(swaggerUrl);
    const endpoints = parseEndpoints(spec);

    return formatDetailedServicesResponse(
      endpoints,
      spec,
      `${spec.info.title} (${spec.info.version})`
    );
  } catch (error) {
    logger.error(
      { error, swaggerUrl },
      "Failed to get all service information"
    );
    return {
      content: [
        {
          type: "text",
          text: `Error: Failed to get all service information from ${swaggerUrl} - ${error}`,
        },
      ],
      isError: true,
    };
  }
}

function formatDetailedServicesResponse(
  endpoints: any[],
  spec: any,
  source: string
): any {
  const services = endpoints.map((endpoint) => {
    const paramDetails = formatParameters(endpoint.parameters);
    const requestBodyDetails = formatRequestBody(endpoint.requestBody);
    const responseDetails = formatResponses(endpoint.responses);

    return {
      id: endpoint.id,
      path: endpoint.path,
      method: endpoint.method,
      summary: endpoint.summary || "No summary available",
      description: endpoint.description || "No description available",
      parameters: paramDetails,
      requestBody: requestBodyDetails,
      responses: responseDetails,
    };
  });

  const detailedText =
    `Available API services from ${source}:\n\n` +
    services
      .map((service) => {
        let serviceText = `## ${service.id}\n`;
        serviceText += `**Method:** ${service.method.toUpperCase()}\n`;
        serviceText += `**Path:** ${service.path}\n`;
        serviceText += `**Summary:** ${service.summary}\n`;
        serviceText += `**Service ID:** ${service.id}\n`;

        if (service.description && service.description !== service.summary) {
          serviceText += `**Description:** ${service.description}\n`;
        }

        if (service.parameters.length > 0) {
          serviceText += `\n**Parameters:**\n`;
          service.parameters.forEach((param: any) => {
            serviceText += `  - \`${param.name}\` (${param.in})`;
            if (param.required) serviceText += ` **required**`;
            if (param.description) serviceText += ` - ${param.description}`;
            serviceText += `\n`;
          });
        }

        if (service.requestBody) {
          serviceText += `\n**Request Body:**\n`;
          serviceText += `  - **Required:** ${
            service.requestBody.required ? "Yes" : "No"
          }\n`;
          if (service.requestBody.description) {
            serviceText += `  - **Description:** ${service.requestBody.description}\n`;
          }
          serviceText += `  - **Content Types:** ${Object.keys(
            service.requestBody.content
          ).join(", ")}\n`;
        }

        if (service.responses && Object.keys(service.responses).length > 0) {
          serviceText += `\n**Responses:**\n`;
          Object.entries(service.responses).forEach(
            ([code, response]: [string, any]) => {
              serviceText += `  - **${code}:** ${response.description}\n`;
              if (
                response.content &&
                Object.keys(response.content).length > 0
              ) {
                serviceText += `    - Content Types: ${Object.keys(
                  response.content
                ).join(", ")}\n`;
              }
            }
          );
        }

        return serviceText;
      })
      .join("\n\n");

  return {
    content: [
      {
        type: "text",
        text: detailedText,
      },
    ],
  };
}

function formatParameters(parameters: any[]): any[] {
  return parameters.map((param) => ({
    name: param.name,
    in: param.in,
    required: param.required,
    description: param.description,
    schema: param.schema,
  }));
}

function formatRequestBody(requestBody: any): any {
  if (!requestBody) return null;

  return {
    description: requestBody.description,
    required: requestBody.required,
    content: Object.keys(requestBody.content || {}),
  };
}

function formatResponses(responses: Record<string, any>): any {
  const formatted: any = {};
  for (const [code, response] of Object.entries(responses)) {
    formatted[code] = {
      description: response.description,
      content: response.content ? Object.keys(response.content) : [],
    };
  }
  return formatted;
}
