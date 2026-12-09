import { type Page } from "@playwright/test";

/**
 * Base Page Object providing shared navigation and page metadata helpers.
 */
export abstract class BasePage {
  protected readonly page: Page;

  abstract readonly path: string;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to this page's route relative to Playwright's configured baseURL.
   */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /**
   * Return the current browser URL.
   */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /**
   * Return the current document title.
   */
  async getTitle(): Promise<string> {
    return this.page.title();
  }
}
