import { createFieldPayload } from "@data/field.factory";
import { expect, test } from "@fixtures/test.fixture";

test.describe("Farm fields management UI flow", () => {
  test("TC-002: authenticated user can create a farm field and see persisted stats", async ({
    authenticatedPage,
    staffFieldsPage,
  }) => {
    const field = createFieldPayload();

    await staffFieldsPage.goto();
    await expect(staffFieldsPage.fieldsStats).toContainText("Fields: 0 | Total Area: 0 ha");

    await staffFieldsPage.createField(field);

    await expect(staffFieldsPage.fieldItemByName(field.name)).toBeVisible();
    await expect(staffFieldsPage.fieldItemByName(field.name)).toContainText(String(field.area));
    await expect(staffFieldsPage.fieldsStats).toContainText(
      `Fields: 1 | Total Area: ${field.area} ha`,
    );

    await authenticatedPage.reload();

    await expect(staffFieldsPage.fieldItemByName(field.name)).toBeVisible();
    await expect(staffFieldsPage.fieldsStats).toContainText(
      `Fields: 1 | Total Area: ${field.area} ha`,
    );
  });
});
