import { loadSwaggerSpec } from "../swagger/loader.js";
import { parseEndpoints, getEndpointById } from "../swagger/parser.js";
import { specCache } from "../swagger/cache.js";
import { logger } from "../utils/logger.js";

export async function getServiceInformation(
  swaggerUrl: string,
  serviceId: string
) {
  try {
    // Check cache first
    let spec: any = null;
    let endpoints: any[] = [];

    if (specCache.has(swaggerUrl)) {
      const cached = specCache.get(swaggerUrl);
      if (cached) {
        logger.info(
          { swaggerUrl, serviceId },
          "Using cached spec for service information"
        );
        spec = cached.spec;
        endpoints = cached.endpoints;
      }
    }

    if (!spec) {
      // Load from URL if not cached or cache miss
      spec = await loadSwaggerSpec(swaggerUrl);
      endpoints = parseEndpoints(spec);
    }

    const endpoint = getEndpointById(endpoints, serviceId);

    if (!endpoint) {
      throw new Error(`Service with ID '${serviceId}' not found`);
    }

    // Build comprehensive service information
    const serviceInfo = {
      id: endpoint.id,
      method: endpoint.method.toUpperCase(),
      path: endpoint.path,
      summary: endpoint.summary || "No summary available",
      description: endpoint.description || "No description available",
      parameters: endpoint.parameters.map((param) => ({
        name: param.name,
        in: param.in,
        description: param.description || "",
        required: param.required,
        schema: param.schema,
      })),
      requestBody: endpoint.requestBody
        ? {
            description: endpoint.requestBody.description || "",
            required: endpoint.requestBody.required || false,
            content: endpoint.requestBody.content,
          }
        : null,
      responses: endpoint.responses,
    };

    // Generate example usage
    const exampleUsage = generateExampleUsage(endpoint);

    logger.info({ serviceId, swaggerUrl }, "Service information retrieved");

    return {
      content: [
        {
          type: "text",
          text: `# Service Information: ${serviceId}

## Overview
- **Method**: ${serviceInfo.method}
- **Path**: ${serviceInfo.path}
- **Summary**: ${serviceInfo.summary}
- **Description**: ${serviceInfo.description}

## Parameters
${
  serviceInfo.parameters.length > 0
    ? serviceInfo.parameters
        .map(
          (param) =>
            `- **${param.name}** (${param.in}) ${
              param.required ? "- Required" : "- Optional"
            }\n  ${param.description}`
        )
        .join("\n")
    : "No parameters required"
}

## Request Body
${
  serviceInfo.requestBody
    ? `**Content Type**: ${Object.keys(serviceInfo.requestBody.content).join(
        ", "
      )}\n**Required**: ${serviceInfo.requestBody.required}\n${
        serviceInfo.requestBody.description
          ? `**Description**: ${serviceInfo.requestBody.description}`
          : ""
      }`
    : "No request body required"
}

## Responses
${Object.entries(serviceInfo.responses)
  .map(
    ([code, response]: [string, any]) =>
      `### ${code} ${response.description || ""}
${
  response.content
    ? `**Content Types**: ${Object.keys(response.content).join(", ")}`
    : ""
}`
  )
  .join("\n\n")}

## Example Usage
\`\`\`javascript
${exampleUsage}
\`\`\``,
        },
      ],
    };
  } catch (error) {
    logger.error(
      { serviceId, swaggerUrl, error },
      "Failed to get service information"
    );
    return {
      content: [
        {
          type: "text",
          text: `Error: Failed to get service information for ${serviceId} from ${swaggerUrl} - ${error}`,
        },
      ],
      isError: true,
    };
  }
}

function generateExampleUsage(endpoint: any): string {
  const config = { baseUrl: "https://api.example.com" }; // This would come from config
  let url = config.baseUrl + endpoint.path;

  // Replace path parameters with examples
  for (const param of endpoint.parameters) {
    if (param.in === "path") {
      url = url.replace(`{${param.name}}`, `\${${param.name}}`);
    }
  }

  // Build query parameters
  const queryParams: string[] = [];
  for (const param of endpoint.parameters) {
    if (param.in === "query") {
      queryParams.push(`${param.name}=\${${param.name}}`);
    }
  }

  if (queryParams.length > 0) {
    url += `?\${${queryParams.join("&")}}`;
  }

  let example = `// ${endpoint.method.toUpperCase()} ${endpoint.path}
// ${endpoint.summary || ""}

const response = await fetch('${url}', {
  method: '${endpoint.method.toUpperCase()}'`;

  // Add headers
  const headers: string[] = [];
  if (endpoint.requestBody && endpoint.requestBody.content) {
    const contentTypes = Object.keys(endpoint.requestBody.content);
    if (contentTypes.includes("application/json")) {
      headers.push(`  'Content-Type': 'application/json'`);
    }
  }

  if (headers.length > 0) {
    example += `,
  headers: {
${headers.join(",\n")}
  }`;
  }

  // Add body if needed
  if (endpoint.requestBody && endpoint.requestBody.content) {
    const contentTypes = Object.keys(endpoint.requestBody.content);
    if (contentTypes.includes("application/json")) {
      example += `,
  body: JSON.stringify({
    // Add your request body here
  })`;
    }
  }

  example += `
});

const data = await response.json();
console.log(data);`;

  return example;
}
