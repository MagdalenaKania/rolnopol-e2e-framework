import { type Locator, type Page } from "@playwright/test";
import { type LoginPayload } from "@api/auth.api-client";
import { BasePage } from "@pages/base.page";

/**
 * Page Object for Rolnopol user login (/login.html).
 */
export class LoginPage extends BasePage {
  readonly path = "/login.html";
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly message: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId("email-input");
    this.passwordInput = page.getByTestId("password-input");
    this.submitButton = page.getByTestId("login-submit-btn");
    this.message = page.getByTestId("login-message");
  }

  /**
   * Fill credentials and submit the login form.
   */
  async login(credentials: Pick<LoginPayload, "email" | "password">): Promise<void> {
    await this.emailInput.fill(credentials.email);
    await this.passwordInput.fill(credentials.password);
    await this.submitButton.click();
  }
}
