import { type APIRequestContext, type APIResponse } from "@playwright/test";
import { env } from "@config/env";

export interface ApiRequestOptions {
  token?: string;
  data?: unknown;
  params?: Record<string, string | number | boolean>;
  headers?: Record<string, string>;
}

/**
 * Base HTTP client wrapping Playwright's APIRequestContext for /api/v1/* endpoints.
 */
export class BaseApiClient {
  protected readonly request: APIRequestContext;
  protected readonly baseUrl: string;

  constructor(request: APIRequestContext, baseUrl: string = env.API_BASE_URL) {
    this.request = request;
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  private buildUrl(endpoint: string): string {
    const normalized = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    return `${this.baseUrl}${normalized}`;
  }

  private buildHeaders(options?: ApiRequestOptions): Record<string, string> {
    const headers: Record<string, string> = {
      ...options?.headers,
    };

    if (options?.token) {
      headers.token = options.token;
    }

    return headers;
  }

  async get(endpoint: string, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.get(this.buildUrl(endpoint), {
      headers: this.buildHeaders(options),
      params: options?.params,
    });
  }

  async post(endpoint: string, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.post(this.buildUrl(endpoint), {
      headers: this.buildHeaders(options),
      data: options?.data,
      params: options?.params,
    });
  }

  async put(endpoint: string, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.put(this.buildUrl(endpoint), {
      headers: this.buildHeaders(options),
      data: options?.data,
      params: options?.params,
    });
  }

  async delete(endpoint: string, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.delete(this.buildUrl(endpoint), {
      headers: this.buildHeaders(options),
      params: options?.params,
    });
  }
}
