# GitHub Copilot Instructions for Swagger MCP Adapter

## Project Overview

This is a TypeScript-based MCP (Model Context Protocol) server that integrates with Swagger/OpenAPI specifications to expose API endpoints as tools for Large Language Models (LLMs). The project provides a seamless way to connect existing REST APIs to LLMs, allowing them to make requests and receive responses through standardized MCP commands.

The server reads Swagger/OpenAPI files, parses the endpoints, and exposes them as MCP tools that LLMs can invoke. This enables LLMs to interact with your APIs in a structured, validated manner.

## Architecture & Structure

Based on best practices for TypeScript/Node.js projects, this project follows a modular structure optimized for maintainability and scalability:

```
swagger-mcp-adapter/
├─ src/
│  ├─ index.ts              # MCP server entrypoint
│  ├─ server.ts             # MCP server setup (SDK integration)
│  ├─ swagger/
│  │   ├─ loader.ts         # Load & validate swagger/openapi files
│  │   ├─ parser.ts         # Parse specifications into normalized endpoints
│  │   ├─ cache.ts          # Memory state management for loaded specs
│  │   └─ types.ts          # TypeScript type definitions from OpenAPI
│  ├─ commands/
│  │   ├─ listServices.ts   # MCP command to list available services
│  │   ├─ callService.ts    # MCP command to call a specific service
│  │   └─ loadSpec.ts       # MCP command to load a new swagger spec
│  ├─ http/
│  │   ├─ client.ts         # HTTP client wrapper (axios/fetch)
│  │   └─ validator.ts      # Request/response validation with Zod
│  ├─ utils/
│  │   └─ logger.ts         # Structured logging utility
│  └─ config.ts             # Configuration management
├─ test/
│  ├─ swagger.mock.json     # Mock OpenAPI specification for testing
│  └─ server.test.ts        # Unit and integration tests
├─ package.json             # Project dependencies and scripts
├─ biome.json               # Biome configuration
├─ tsconfig.json            # TypeScript configuration
├─ README.md                # Project documentation
```

### Directory Guidelines

#### `/src` - Source Code

- Contains all TypeScript source files
- Organized by feature/domain for better maintainability
- Entry point is `index.ts` for the MCP server

#### `/src/swagger` - OpenAPI/Swagger Handling

- `loader.ts`: Handles loading OpenAPI specs from files or URLs
- `parser.ts`: Parses specifications into normalized data structures
- `cache.ts`: Memory state management for loaded specs and endpoints
- `types.ts`: Generated TypeScript interfaces from OpenAPI schemas

#### `/src/commands` - MCP Commands

- Implements MCP protocol commands as tools for LLMs
- `loadSpec.ts`: Loads and caches a new Swagger/OpenAPI specification by URL
- `listServices.ts`: Returns available API endpoints for a specific loaded spec
- `callService.ts`: Executes API calls with provided parameters for a specific spec

#### `/src/http` - HTTP Client & Validation

- `client.ts`: Generic HTTP client for making API requests
- `validator.ts`: Schema validation using Zod based on OpenAPI specs

#### `/src/utils` - Utilities

- Shared utility functions and helpers
- Logging, error handling, and common operations

#### `/test` - Test Files

- Unit tests for individual modules
- Integration tests for MCP server functionality
- Mock data for testing without external dependencies

## TypeScript Modules & Dependencies

- Use npm for dependency management (`package.json`)
- Module should use ESM (`"type": "module"` in package.json)
- Keep dependencies minimal and regularly updated
- Use `npm audit` and `npm update` for security and updates
- Export main functionality through `package.json` exports field

## TypeScript Development Standards

### Code Style & Formatting

- Always use `biome` for code formatting and linting
- Follow TypeScript naming conventions: camelCase for variables/functions, PascalCase for classes/interfaces
- Use meaningful variable names; avoid abbreviations
- Keep functions small and focused on a single responsibility
- Prefer `const` over `let`, use `let` only when reassignment is necessary

### Error Handling

- **Always handle errors appropriately** after async operations
- Use `try/catch` blocks for synchronous errors
- Return errors as rejected Promises for async operations
- Create custom error classes for domain-specific errors
- Use structured logging for error details with context

```typescript
// Good
try {
  const result = await service.callEndpoint(params);
  return result;
} catch (error) {
  logger.error("Failed to call endpoint", { error, params });
  throw new APIError("Service call failed", { cause: error });
}
```

### Memory State Management

- **Spec Cache**: Maintain in-memory cache of loaded Swagger/OpenAPI specifications
- **Endpoint Cache**: Cache parsed endpoints for each loaded spec to avoid re-parsing
- **URL-based Loading**: Support dynamic loading of specs by URL with unique identifiers
- **Cache Invalidation**: Implement TTL-based cache invalidation for stale specs
- **Concurrent Access**: Handle concurrent requests to the same spec safely

### MCP Server Setup

- Use the official `@modelcontextprotocol/sdk` for MCP implementation
- Implement proper tool definitions with schemas
- Handle MCP protocol messages correctly
- Support graceful shutdown with signal handlers
- Validate all inputs according to MCP specifications

### HTTP Requests & Validation

- Use Axios or native fetch for HTTP requests
- Implement proper timeout and retry logic
- Validate request parameters against OpenAPI schemas using Zod
- Handle different content types (JSON, form-data, etc.)
- Return normalized responses to LLMs

### Schema Validation & Type Safety

- Use Zod for runtime validation of OpenAPI schemas
- Generate TypeScript types from OpenAPI specifications
- Validate both incoming parameters and outgoing responses
- Provide clear error messages for validation failures

### Testing

- Write unit tests for all modules using Vitest
- Use mock servers for integration testing
- Test error scenarios and edge cases
- Maintain high test coverage (>80%)
- Run tests in CI/CD pipeline

## Project-Specific Guidelines

### Configuration Management

- Use environment variables for configuration
- Provide sensible defaults for all configuration values
- Validate configuration on startup
- Support multiple environments (development, staging, production)
- Make OpenAPI source configurable (file path or URL)

### API Integration

- Support both JSON and YAML OpenAPI specifications
- Handle authentication requirements (API keys, OAuth, etc.)
- Implement rate limiting to prevent API abuse
- Cache responses when appropriate to reduce load
- Provide fallback mechanisms for API failures

### Security & Validation

- Validate all inputs to prevent injection attacks
- Implement proper CORS handling if needed
- Use HTTPS for all external API calls
- Sanitize and validate OpenAPI specifications
- Implement request/response size limits

### Logging & Monitoring

- Use structured logging with Pino for consistent log format
- Log important events: API calls, errors, performance metrics
- Include contextual information in logs (request IDs, user info)
- Monitor MCP server health and performance
- Alert on critical errors or performance degradation

## Development Workflow

1. **Project Setup**

   - Initialize Node.js + TypeScript project with proper tooling
   - Set up Biome, and Vitest for development

2. **Memory State & Caching System**

   - Implement in-memory cache for loaded Swagger specs
   - Create cache management for parsed endpoints
   - Add URL-based spec identification and loading
   - Implement cache invalidation and cleanup

3. **Swagger/OpenAPI Parser**

   - Implement loader for JSON/YAML specifications from URLs or files
   - Parse endpoints and generate TypeScript interfaces
   - Normalize service metadata for MCP exposure
   - Integrate with caching system for performance

4. **MCP Server Implementation**

   - Set up MCP server with SDK
   - Implement `loadSpec`, `listServices`, and `callService` commands
   - Handle LLM tool invocations with spec-specific context
   - Support multiple concurrent specs in memory

5. **Request/Response Handling**

   - Create generic HTTP client with error handling
   - Implement schema validation with Zod
   - Normalize responses for LLM consumption
   - Handle authentication and rate limiting per spec

   - Create generic HTTP client with error handling
   - Implement schema validation with Zod
   - Normalize responses for LLM consumption

6. **Best Practices Implementation**

   - Add configurable OpenAPI source support
   - Implement comprehensive error handling
   - Add structured logging throughout
   - Ensure strong typing across the codebase

7. **Testing Strategy**

   - Write unit tests for all core functionality
   - Create contract tests with mock APIs
   - Implement end-to-end tests with mock OpenAPI specs

8. **Release Preparation**
   - Configure package.json for ESM and exports
   - Set up GitHub Actions for automated publishing
   - Create comprehensive documentation

## Technology Stack

- **Core:** TypeScript, Node.js (ESM)
- **MCP SDK:** `@modelcontextprotocol/sdk`
- **OpenAPI/Swagger:** `swagger-parser`, `openapi-typescript`
- **Validation:** `zod`
- **HTTP Client:** `axios` or native `fetch`
- **Testing:** `vitest`
- **Logging:** `pino`
- **Build:** `tsup` (faster, modern bundler)

## Development Plan

1. Set up project with npm, TypeScript, Biome, and Vitest
2. Create minimal MCP server with a "hello world" tool
3. Implement memory state and caching system for specs
4. Implement Swagger loader to read YAML/JSON specifications from URLs or files
5. Build parser to extract endpoints and parameters with caching
6. Add `loadSpec` command to dynamically load new Swagger specs
7. Add `listServices` command to return available endpoints for loaded specs
8. Implement `callService` command for API execution with spec context
9. Integrate Zod validation for parameters and responses
10. Add logging and comprehensive error handling
11. Write tests using mock OpenAPI specifications
12. Prepare for npm publication with alpha release

This plan allows for incremental development with clear milestones. Each step builds upon the previous, ensuring a solid foundation for the MCP server with proper memory state management.

## Improved Flow Architecture

### Current Flow Issues (Before)

- **No Memory State**: Each command reloads and reparses the entire Swagger spec
- **Static Configuration**: Only supports one hardcoded spec source
- **Inefficient Caching**: No reuse of parsed endpoints across requests
- **Limited Flexibility**: Cannot dynamically load different specs

### Improved Flow (After)

- **Memory State Management**: In-memory cache for loaded specs and parsed endpoints
- **Dynamic Spec Loading**: Support for loading specs by URL with unique identifiers
- **Efficient Caching**: Reuse parsed endpoints to avoid redundant processing
- **Multi-Spec Support**: Handle multiple concurrent specs in memory

### Flow Sequence

1. **Load Spec Command**

   ```
   User/LLM → loadSpec(url) → Cache spec with unique ID → Return spec ID
   ```

2. **List Services Command**

   ```
   User/LLM → listServices(specId) → Retrieve from cache → Return endpoints
   ```

3. **Call Service Command**
   ```
   User/LLM → callService(specId, serviceId, params) → Retrieve from cache → Execute API call
   ```

### Memory State Structure

```typescript
interface SpecCache {
  [specId: string]: {
    spec: SwaggerSpec;
    endpoints: ParsedEndpoint[];
    loadedAt: Date;
    ttl: number;
  };
}
```

### Benefits

- **Performance**: Avoid reloading/parsing the same spec multiple times
- **Flexibility**: Support multiple specs simultaneously
- **Scalability**: Handle concurrent requests efficiently
- **Reliability**: Cache invalidation prevents stale data issues
