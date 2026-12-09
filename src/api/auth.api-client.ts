import { type APIResponse } from "@playwright/test";
import { BaseApiClient } from "@api/base.api-client";

export interface RegisterPayload {
  email: string;
  displayedName?: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  twoFactorCode?: string;
}

export interface AuthUser {
  id: number | string;
  email: string;
  displayedName?: string;
}

export interface AuthSessionData {
  user: AuthUser;
  token: string;
  expiration?: string | number;
  loginTime?: string | number;
}

export interface ApiEnvelope<T> {
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Typed client for Rolnopol authentication and session endpoints.
 */
export class AuthApiClient extends BaseApiClient {
  async register(payload: RegisterPayload): Promise<APIResponse> {
    return this.post("/register", { data: payload });
  }

  async login(payload: LoginPayload): Promise<APIResponse> {
    return this.post("/login", { data: payload });
  }

  async logout(token?: string): Promise<APIResponse> {
    return this.post("/logout", { token });
  }

  async authorize(token?: string): Promise<APIResponse> {
    return this.get("/authorization", { token });
  }

  async deleteProfile(token: string): Promise<APIResponse> {
    return this.delete("/users/profile", { token });
  }
}
