#!/usr/bin/env node

import { spawn } from "child_process";
import { config } from "dotenv";

// Load environment variables
config({ silent: true });

async function testMCPServer() {
  console.log("🧪 Testing MCP Server...\n");

  // Start the MCP server
  const server = spawn("npm", ["run", "dev"], {
    stdio: ["pipe", "pipe", "pipe"],
    cwd: process.cwd(),
  });

  let responseBuffer = "";

  server.stdout.on("data", (data) => {
    responseBuffer += data.toString();
  });

  server.stderr.on("data", (data) => {
    console.log("Server log:", data.toString().trim());
  });

  // Wait for server to start
  await new Promise((resolve) => setTimeout(resolve, 2000));

  console.log("📤 Sending tools/list request...");

  // Send tools/list request
  const listRequest =
    '{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}\n';
  server.stdin.write(listRequest);

  // Wait for response
  await new Promise((resolve) => setTimeout(resolve, 1000));

  console.log("📥 Response received:");
  console.log(responseBuffer || "No response received");

  // Test list_services tool
  console.log("\n📤 Sending list_services request...");
  responseBuffer = "";
  const servicesRequest =
    '{"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "list_services"}}\n';
  server.stdin.write(servicesRequest);

  // Wait for response
  await new Promise((resolve) => setTimeout(resolve, 1000));

  console.log("📥 Response received:");
  console.log(responseBuffer || "No response received");

  console.log("\n✅ Test completed!");
  server.kill();
}

testMCPServer().catch(console.error);
