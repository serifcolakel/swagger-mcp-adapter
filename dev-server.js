#!/usr/bin/env node

// Development server wrapper for MCP inspector
// This ensures proper command parsing for the inspector

const { spawn } = require("child_process");

// Start tsx in watch mode with proper argument separation
const child = spawn("npx", ["tsx", "watch", "src/index.ts"], {
  stdio: ["pipe", "pipe", "pipe"], // Don't inherit stdio to prevent environment variable pollution
  cwd: process.cwd(),
  env: {
    ...process.env,
    // Suppress dotenv warnings and other outputs
    DOTENV_CONFIG_SILENT: "true",
    NODE_NO_WARNINGS: "1",
  },
});

// Pipe only stderr and stdout, suppress any unwanted output
child.stdout.on("data", (data) => {
  const output = data.toString();
  // Only pass through JSON messages (MCP protocol messages)
  if (output.trim().startsWith("{") || output.trim().startsWith("[")) {
    process.stdout.write(data);
  }
});

child.stderr.on("data", (data) => {
  const output = data.toString();
  // Filter out dotenv and other unwanted warnings
  if (!output.includes("dotenv") && !output.includes("ExperimentalWarning")) {
    process.stderr.write(data);
  }
});

child.on("error", (error) => {
  console.error("Failed to start development server:", error);
  process.exit(1);
});

child.on("exit", (code) => {
  process.exit(code);
});

// Handle process termination
process.on("SIGINT", () => {
  child.kill("SIGINT");
});

process.on("SIGTERM", () => {
  child.kill("SIGTERM");
});
