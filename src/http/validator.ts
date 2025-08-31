import { z } from "zod";
import { logger } from "../utils/logger.js";

// Basic validation schemas
export const HttpRequestSchema = z.object({
  method: z.string().min(1),
  url: z.string().url(),
  body: z.any().optional(),
  headers: z.record(z.string()).optional(),
});

export const HttpResponseSchema = z.object({
  status: z.number(),
  statusText: z.string(),
  data: z.any(),
  headers: z.record(z.string()),
});

export function validateRequest(request: any): boolean {
  try {
    HttpRequestSchema.parse(request);
    return true;
  } catch (error) {
    logger.error({ error }, "Request validation failed");
    return false;
  }
}

export function validateResponse(response: any): boolean {
  try {
    HttpResponseSchema.parse(response);
    return true;
  } catch (error) {
    logger.error({ error }, "Response validation failed");
    return false;
  }
}

// TODO: Add more sophisticated validation based on OpenAPI schemas
