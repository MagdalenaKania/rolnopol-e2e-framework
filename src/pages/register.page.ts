import { type Locator, type Page } from "@playwright/test";
import { type RegisterPayload } from "@api/auth.api-client";
import { BasePage } from "@pages/base.page";

/**
 * Page Object for Rolnopol user registration (/register.html).
 */
export class RegisterPage extends BasePage {
  readonly path = "/register.html";
  readonly emailInput: Locator;
  readonly displayNameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly message: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId("email-input");
    this.displayNameInput = page.getByTestId("display-name-input");
    this.passwordInput = page.getByTestId("password-input");
    this.submitButton = page.getByTestId("register-submit-btn");
    this.message = page.getByTestId("register-message");
  }

  /**
   * Fill and submit the registration form for a new user.
   */
  async register(user: RegisterPayload): Promise<void> {
    await this.emailInput.fill(user.email);
    if (user.displayedName) {
      await this.displayNameInput.fill(user.displayedName);
    }
    await this.passwordInput.fill(user.password);
    await this.submitButton.click();
  }
}
