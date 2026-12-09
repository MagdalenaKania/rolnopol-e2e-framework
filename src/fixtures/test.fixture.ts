import { test as base, expect, type Page } from "@playwright/test";
import {
  type ApiEnvelope,
  AuthApiClient,
  type AuthSessionData,
  type AuthUser,
  type RegisterPayload,
} from "@api/auth.api-client";
import { FieldsApiClient } from "@api/fields.api-client";
import { NavbarComponent } from "@components/navbar.component";
import { env } from "@config/env";
import { createUniqueUser } from "@data/user.factory";
import { LoginPage } from "@pages/login.page";
import { RegisterPage } from "@pages/register.page";
import { StaffFieldsPage } from "@pages/staff-fields.page";

export interface AuthenticatedUserContext {
  credentials: RegisterPayload;
  user: AuthUser;
  token: string;
  loginTime?: string | number;
}

export interface FrameworkFixtures {
  authApi: AuthApiClient;
  fieldsApi: FieldsApiClient;
  navbar: NavbarComponent;
  registerPage: RegisterPage;
  loginPage: LoginPage;
  staffFieldsPage: StaffFieldsPage;
  authenticatedUser: AuthenticatedUserContext;
  authenticatedPage: Page;
}

/**
 * Custom Playwright fixtures providing POMs, API clients, and isolated user sessions.
 */
export const test = base.extend<FrameworkFixtures>({
  authApi: async ({ request }, use) => {
    await use(new AuthApiClient(request));
  },

  fieldsApi: async ({ request }, use) => {
    await use(new FieldsApiClient(request));
  },

  navbar: async ({ page }, use) => {
    await use(new NavbarComponent(page));
  },

  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  staffFieldsPage: async ({ authenticatedPage }, use) => {
    await use(new StaffFieldsPage(authenticatedPage));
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

    try {
      await use({
        credentials,
        user: session.user,
        token: session.token,
        loginTime: session.loginTime,
      });
    } finally {
      await authApi.deleteProfile(session.token).catch(() => undefined);
    }
  },

  authenticatedPage: async ({ context, page, authenticatedUser }, use) => {
    const label = authenticatedUser.user.displayedName || authenticatedUser.user.email;
    const cookies = [
      {
        name: "rolnopolToken",
        value: authenticatedUser.token,
        url: env.BASE_URL,
      },
      {
        name: "rolnopolIsLogged",
        value: "true",
        url: env.BASE_URL,
      },
      {
        name: "rolnopolUserLabel",
        value: label,
        url: env.BASE_URL,
      },
      {
        name: "rolnopolUserId",
        value: String(authenticatedUser.user.id),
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
