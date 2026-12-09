import { type Locator, type Page } from "@playwright/test";

/**
 * Reusable Page Component encapsulating Rolnopol's dynamic header navigation.
 */
export class NavbarComponent {
  readonly loginLink: Locator;
  readonly registerLink: Locator;
  readonly profileLink: Locator;
  readonly staffFieldsLink: Locator;
  readonly marketplaceLink: Locator;
  readonly logoutButton: Locator;
  readonly welcomeText: Locator;

  constructor(page: Page) {
    const header = page.locator("#header-component");
    this.loginLink = header.getByRole("link", { name: "Login" });
    this.registerLink = header.getByRole("link", { name: "Register" });
    this.profileLink = header.getByRole("link", { name: "Profile" });
    this.staffFieldsLink = header.getByRole("link", { name: "Staff & Fields" });
    this.marketplaceLink = header.getByRole("link", { name: "Marketplace" });
    this.logoutButton = header.getByRole("button", { name: "Logout" });
    this.welcomeText = header.locator(".nav__welcome");
  }

  /**
   * Click the Logout button in the header navigation.
   */
  async logout(): Promise<void> {
    await this.logoutButton.click();
  }
}
