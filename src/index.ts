#!/usr/bin/env node

// MCP Server Entry Point - Hot reloading enabled
import { config } from "dotenv";

// Load environment variables from .env file
const originalStdout = process.stdout.write;
process.stdout.write = () => true; // Suppress stdout during dotenv config
config();
process.stdout.write = originalStdout; // Restore stdout

import { startServer } from "./server.js";
import { logger } from "./utils/logger.js";

async function main() {
  try {
    await startServer();
  } catch (error) {
    logger.error({ error }, "Failed to start MCP server");
    process.exit(1);
  }
}

main();
