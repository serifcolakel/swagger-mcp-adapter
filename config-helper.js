#!/usr/bin/env node

import { config } from "dotenv";
import { loadConfig } from "./src/config.ts";
import { loadSwaggerSpec } from "./src/swagger/loader.ts";

// Load environment variables from .env file
config();

async function showConfig() {
  console.log("🔧 MCP Server Configuration Helper\n");

  const config = loadConfig();
  console.log("Current Configuration:");
  console.log(`📄 Swagger Path: ${config.swaggerPath}`);
  console.log(`🌐 Base URL: ${config.baseUrl || "Using servers from spec"}`);
  console.log(`⏱️  Timeout: ${config.timeout}ms`);
  console.log(`📝 Log Level: ${config.logLevel}\n`);

  try {
    console.log("📋 Loading Swagger Specification...");
    const spec = await loadSwaggerSpec();
    console.log(`✅ Loaded: ${spec.info.title} v${spec.info.version}`);
    console.log(`📊 Paths: ${Object.keys(spec.paths).length}`);
    console.log(`🏗️  Servers: ${spec.servers?.length || 0}\n`);

    if (spec.servers && spec.servers.length > 0) {
      console.log("🌐 Available Servers:");
      spec.servers.forEach((server, index) => {
        console.log(`  ${index + 1}. ${server.url}`);
      });
      console.log("");
    }

    // Show service IDs
    console.log("🔧 Available Service IDs:");
    const { parseEndpoints } = await import("./src/swagger/parser.js");
    const endpoints = parseEndpoints(spec);
    endpoints.forEach((endpoint, index) => {
      console.log(
        `  ${index + 1}. ${endpoint.id} - ${endpoint.method} ${endpoint.path}`
      );
    });
  } catch (error) {
    console.log(`❌ Error loading spec: ${error.message}`);
    console.log(
      "\n💡 Make sure your SWAGGER_PATH points to a valid OpenAPI/Swagger file"
    );
  }
}

console.log("Usage Examples:");
console.log("===============");
console.log("");
console.log("1. Local JSON file:");
console.log("   SWAGGER_PATH=./swagger.json");
console.log("");
console.log("2. Local YAML file:");
console.log("   SWAGGER_PATH=./openapi.yaml");
console.log("");
console.log("3. Remote URL:");
console.log("   SWAGGER_PATH=https://api.example.com/swagger.json");
console.log("");
console.log("4. Popular APIs:");
console.log("   SWAGGER_PATH=https://petstore.swagger.io/v2/swagger.json");
console.log("   SWAGGER_PATH=https://api.github.com/swagger.json");
console.log("");

showConfig().catch(console.error);
