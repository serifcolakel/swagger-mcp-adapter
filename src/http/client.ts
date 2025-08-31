import axios, { AxiosResponse } from "axios";
import { logger } from "../utils/logger.js";
import { loadConfig } from "../config.js";

export interface HttpRequest {
  method: string;
  url: string;
  body?: any;
  headers?: Record<string, string>;
}

export interface HttpResponse {
  status: number;
  statusText: string;
  data: any;
  headers: Record<string, string>;
}

export async function makeHttpRequest(
  request: HttpRequest
): Promise<HttpResponse> {
  const config = loadConfig();

  try {
    logger.info(
      {
        method: request.method,
        url: request.url,
        hasBody: !!request.body,
      },
      "Making HTTP request"
    );

    const axiosConfig = {
      method: request.method,
      url: request.url,
      data: request.body,
      headers: {
        "Content-Type": "application/json",
        ...request.headers,
      },
      timeout: config.timeout,
    };

    const response: AxiosResponse = await axios(axiosConfig);

    logger.info(
      {
        status: response.status,
        url: request.url,
      },
      "HTTP request successful"
    );

    return {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
      headers: response.headers as Record<string, string>,
    };
  } catch (error: any) {
    logger.error(
      {
        method: request.method,
        url: request.url,
        error: error.message,
      },
      "HTTP request failed"
    );

    if (error.response) {
      // Server responded with error status
      return {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        headers: error.response.headers,
      };
    } else if (error.request) {
      // Request was made but no response received
      throw new Error(`Request failed: ${error.message}`);
    } else {
      // Something else happened
      throw new Error(`Request setup failed: ${error.message}`);
    }
  }
}
