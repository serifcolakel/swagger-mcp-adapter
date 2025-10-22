import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { listServices } from "./commands/listServices.js";
import { getServiceInformation } from "./commands/getServiceInformation.js";
import { getAllServiceInformation } from "./commands/getAllServiceInformation.js";
import { getCacheInformation } from "./commands/getCacheInformation.js";
import { logger } from "./utils/logger.js";

export async function startServer() {
  const server = new Server(
    {
      name: "swagger-mcp-adapter",
      version: "0.1.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "list_services",
          description:
            "List all available API services from the Swagger/OpenAPI specification and prepare for caching",
          inputSchema: {
            type: "object",
            properties: {
              swaggerUrl: {
                type: "string",
                description: "URL of the Swagger/OpenAPI specification to load",
              },
            },
            required: ["swaggerUrl"],
          },
        },
        {
          name: "get_service_information",
          description:
            "Get comprehensive information about a specific API service including parameters, request/response schemas, and example usage",
          inputSchema: {
            type: "object",
            properties: {
              swaggerUrl: {
                type: "string",
                description: "URL of the Swagger/OpenAPI specification",
              },
              serviceId: {
                type: "string",
                description: "The ID of the service to get information about",
              },
            },
            required: ["swaggerUrl", "serviceId"],
          },
        },
        {
          name: "get_all_service_information",
          description:
            "Get detailed information about all API services from a Swagger/OpenAPI specification including parameters, request/response schemas, and examples",
          inputSchema: {
            type: "object",
            properties: {
              swaggerUrl: {
                type: "string",
                description:
                  "URL of the Swagger/OpenAPI specification to load and analyze",
              },
            },
            required: ["swaggerUrl"],
          },
        },
        {
          name: "get_cache_information",
          description:
            "Get comprehensive information about the cache status including cached specifications, expiration times, and performance metrics",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
      ],
    };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case "list_services":
          if (!args || typeof args !== "object") {
            throw new Error(
              "Invalid arguments for list_services. Please provide a valid swaggerUrl."
            );
          }
          const listArgs = args as {
            swaggerUrl: string;
          };
          return await listServices(listArgs.swaggerUrl);
        case "get_service_information":
          if (!args || typeof args !== "object") {
            throw new Error(
              "Invalid arguments for get_service_information. Please provide swaggerUrl and serviceId."
            );
          }
          const serviceArgs = args as {
            swaggerUrl: string;
            serviceId: string;
          };
          return await getServiceInformation(
            serviceArgs.swaggerUrl,
            serviceArgs.serviceId
          );
        case "get_all_service_information":
          if (!args || typeof args !== "object") {
            throw new Error(
              "Invalid arguments for get_all_service_information. Please provide a valid swaggerUrl."
            );
          }
          const allServicesArgs = args as {
            swaggerUrl: string;
          };
          return await getAllServiceInformation(allServicesArgs.swaggerUrl);
        case "get_cache_information":
          return await getCacheInformation();
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      logger.error({ tool: name, error }, "Tool execution failed");
      throw error;
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);

  logger.info("Swagger MCP Adapter server started");
}
