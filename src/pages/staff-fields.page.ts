import { expect, type Locator, type Page } from "@playwright/test";
import { type FieldPayload } from "@data/field.factory";
import { BasePage } from "@pages/base.page";

/**
 * Page Object for Rolnopol Staff & Fields management (/staff-fields.html).
 */
export class StaffFieldsPage extends BasePage {
  readonly path = "/staff-fields.html";
  readonly fieldsList: Locator;
  readonly fieldsStats: Locator;
  readonly openAddFieldModalButton: Locator;
  readonly addFieldModal: Locator;
  readonly fieldNameInput: Locator;
  readonly fieldAreaInput: Locator;
  readonly submitFieldButton: Locator;

  constructor(page: Page) {
    super(page);
    this.fieldsList = page.locator("#fieldsList");
    this.fieldsStats = page.locator("#fieldsStats");
    this.openAddFieldModalButton = page.locator("#openAddFieldModal");
    this.addFieldModal = page.locator("#addFieldModal");
    this.fieldNameInput = this.addFieldModal.getByLabel(/Field Name/i);
    this.fieldAreaInput = this.addFieldModal.getByLabel(/Area \(ha\)/i);
    this.submitFieldButton = this.addFieldModal.getByRole("button", { name: "Add Field" });
  }

  /**
   * Open the Add Field modal and wait for it to become visible.
   */
  async openAddFieldModal(): Promise<void> {
    await this.openAddFieldModalButton.click();
    await expect(this.addFieldModal).toBeVisible();
  }

  /**
   * Create a farm field through the Add Field modal form.
   */
  async createField(field: FieldPayload): Promise<void> {
    await this.openAddFieldModal();
    await this.fieldNameInput.fill(field.name);
    await this.fieldAreaInput.fill(String(field.area));
    await this.submitFieldButton.click();
  }

  /**
   * Locate a rendered field list item by its field name.
   */
  fieldItemByName(name: string): Locator {
    return this.fieldsList.locator("li").filter({ hasText: name });
  }
}
