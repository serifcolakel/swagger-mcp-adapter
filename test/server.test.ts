import { describe, it, expect } from "vitest";
import { parseEndpoints, getEndpointById } from "../src/swagger/parser.js";
import { loadSwaggerSpec } from "../src/swagger/loader.js";
import fs from "fs";
import path from "path";

describe("Swagger Parser", () => {
  it("should parse endpoints from comprehensive mock spec", async () => {
    // Load the actual mock spec file
    const mockSpecPath = path.join(__dirname, "swagger.mock.json");
    const mockSpecContent = fs.readFileSync(mockSpecPath, "utf-8");
    const mockSpec = JSON.parse(mockSpecContent);

    const endpoints = parseEndpoints(mockSpec);

    // Should parse all 20 endpoints from the comprehensive mock
    expect(endpoints).toHaveLength(20);

    // Test some specific endpoints
    const getPetEndpoint = endpoints.find((e) => e.id === "get_pet_petId");
    expect(getPetEndpoint).toBeDefined();
    expect(getPetEndpoint?.method).toBe("GET");
    expect(getPetEndpoint?.path).toBe("/pet/{petId}");

    const createPetEndpoint = endpoints.find((e) => e.id === "post_pet");
    expect(createPetEndpoint).toBeDefined();
    expect(createPetEndpoint?.method).toBe("POST");
    expect(createPetEndpoint?.path).toBe("/pet");

    const findPetsEndpoint = endpoints.find(
      (e) => e.id === "get_pet_findByStatus"
    );
    expect(findPetsEndpoint).toBeDefined();
    expect(findPetsEndpoint?.method).toBe("GET");
    expect(findPetsEndpoint?.path).toBe("/pet/findByStatus");
  });

  it("should generate clean service IDs", async () => {
    const mockSpecPath = path.join(__dirname, "swagger.mock.json");
    const mockSpecContent = fs.readFileSync(mockSpecPath, "utf-8");
    const mockSpec = JSON.parse(mockSpecContent);

    const endpoints = parseEndpoints(mockSpec);

    // Test service ID generation
    const serviceIds = endpoints.map((e) => e.id);

    // Should have clean, readable IDs without double underscores
    expect(serviceIds).not.toContain("get__pet");
    expect(serviceIds).not.toContain("post__pet");

    // Should have proper format
    expect(serviceIds.some((id) => id.startsWith("get_"))).toBe(true);
    expect(serviceIds.some((id) => id.startsWith("post_"))).toBe(true);
    expect(serviceIds.some((id) => id.startsWith("put_"))).toBe(true);
    expect(serviceIds.some((id) => id.startsWith("delete_"))).toBe(true);
  });

  it("should handle Swagger 2.0 format correctly", async () => {
    const mockSpecPath = path.join(__dirname, "swagger.mock.json");
    const mockSpecContent = fs.readFileSync(mockSpecPath, "utf-8");
    const mockSpec = JSON.parse(mockSpecContent);

    // Verify it's Swagger 2.0 format
    expect(mockSpec.swagger).toBe("2.0");
    expect(mockSpec.host).toBe("petstore.swagger.io");
    expect(mockSpec.basePath).toBe("/v2");

    const endpoints = parseEndpoints(mockSpec);

    // Should still parse correctly despite being Swagger 2.0
    expect(endpoints.length).toBeGreaterThan(0);

    // Test that parameters are parsed correctly
    const endpointWithParams = endpoints.find((e) =>
      e.path.includes("{petId}")
    );
    expect(endpointWithParams).toBeDefined();
    expect(endpointWithParams?.parameters.some((p) => p.name === "petId")).toBe(
      true
    );
  });

  it("should find endpoint by ID", async () => {
    const mockSpecPath = path.join(__dirname, "swagger.mock.json");
    const mockSpecContent = fs.readFileSync(mockSpecPath, "utf-8");
    const mockSpec = JSON.parse(mockSpecContent);

    const endpoints = parseEndpoints(mockSpec);

    // Test getEndpointById function
    const foundEndpoint = getEndpointById(endpoints, "get_pet_petId");
    expect(foundEndpoint).toBeDefined();
    expect(foundEndpoint?.method).toBe("GET");
    expect(foundEndpoint?.path).toBe("/pet/{petId}");

    // Test with non-existent ID
    const notFoundEndpoint = getEndpointById(endpoints, "non_existent_id");
    expect(notFoundEndpoint).toBeUndefined();
  });

  it("should handle different path patterns", async () => {
    const mockSpecPath = path.join(__dirname, "swagger.mock.json");
    const mockSpecContent = fs.readFileSync(mockSpecPath, "utf-8");
    const mockSpec = JSON.parse(mockSpecContent);

    const endpoints = parseEndpoints(mockSpec);

    // Test different path patterns
    const simplePath = endpoints.find((e) => e.path === "/pet");
    expect(simplePath).toBeDefined();

    const pathWithParam = endpoints.find((e) => e.path === "/pet/{petId}");
    expect(pathWithParam).toBeDefined();

    const nestedPath = endpoints.find(
      (e) => e.path === "/store/order/{orderId}"
    );
    expect(nestedPath).toBeDefined();

    const complexPath = endpoints.find(
      (e) => e.path === "/pet/{petId}/uploadImage"
    );
    expect(complexPath).toBeDefined();
  });

  it("should parse parameters correctly", async () => {
    const mockSpecPath = path.join(__dirname, "swagger.mock.json");
    const mockSpecContent = fs.readFileSync(mockSpecPath, "utf-8");
    const mockSpec = JSON.parse(mockSpecContent);

    const endpoints = parseEndpoints(mockSpec);

    // Test path parameters
    const petEndpoint = endpoints.find((e) => e.id === "get_pet_petId");
    const petIdParam = petEndpoint?.parameters.find((p) => p.name === "petId");
    expect(petIdParam).toBeDefined();
    expect(petIdParam?.in).toBe("path");
    expect(petIdParam?.required).toBe(true);

    // Test query parameters
    const findByStatusEndpoint = endpoints.find(
      (e) => e.id === "get_pet_findByStatus"
    );
    const statusParam = findByStatusEndpoint?.parameters.find(
      (p) => p.name === "status"
    );
    expect(statusParam).toBeDefined();
    expect(statusParam?.in).toBe("query");
    expect(statusParam?.required).toBe(true);
  });
});
