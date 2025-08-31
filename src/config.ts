export interface Config {
  swaggerPath: string;
  baseUrl?: string;
  timeout: number;
  logLevel: string;
}

export function loadConfig(): Config {
  return {
    swaggerPath: process.env.SWAGGER_PATH || "./swagger.json",
    baseUrl: process.env.BASE_URL,
    timeout: parseInt(process.env.TIMEOUT || "30000"),
    logLevel: process.env.LOG_LEVEL || "info",
  };
}
