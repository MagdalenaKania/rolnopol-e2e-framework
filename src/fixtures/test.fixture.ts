import { test as base, expect, type Page } from "@playwright/test";
import {
  type ApiEnvelope,
  AuthApiClient,
  type AuthSessionData,
  type AuthUser,
  type RegisterPayload,
} from "@api/auth.api-client";
import { env } from "@config/env";
import { createUniqueUser } from "@data/user.factory";

export interface AuthenticatedUserContext {
  credentials: RegisterPayload;
  user: AuthUser;
  token: string;
  loginTime?: string | number;
}

export interface FrameworkFixtures {
  authApi: AuthApiClient;
  authenticatedUser: AuthenticatedUserContext;
  authenticatedPage: Page;
}

/**
 * Custom Playwright fixtures providing API clients and per-test isolated user sessions.
 */
export const test = base.extend<FrameworkFixtures>({
  authApi: async ({ request }, use) => {
    await use(new AuthApiClient(request));
  },

  authenticatedUser: async ({ authApi }, use) => {
    const credentials = createUniqueUser();
    const response = await authApi.register(credentials);
    expect(response.status(), "User provisioning via /api/v1/register failed").toBe(201);

    const body = (await response.json()) as ApiEnvelope<AuthSessionData>;
    const session = body.data;
    if (!session?.token || !session.user) {
      throw new Error("Register response missing expected session data or token");
    }

    await use({
      credentials,
      user: session.user,
      token: session.token,
      loginTime: session.loginTime,
    });
  },

  authenticatedPage: async ({ context, page, authenticatedUser }, use) => {
    const cookies = [
      {
        name: "rolnopolToken",
        value: authenticatedUser.token,
        url: env.BASE_URL,
      },
    ];

    if (authenticatedUser.loginTime !== undefined) {
      cookies.push({
        name: "rolnopolLoginTime",
        value: String(authenticatedUser.loginTime),
        url: env.BASE_URL,
      });
    }

    await context.addCookies(cookies);
    await use(page);
  },
});

export { expect };
