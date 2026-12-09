import {
  MOCK_FIELDS_DATASET,
  MOCK_FIELDS_EMPTY_BODY,
  MOCK_FIELDS_EXPECTED_TOTAL_AREA,
  MOCK_FIELDS_SUCCESS_BODY,
  mockGetFields,
} from "@data/fields.mock";
import { expect, test } from "@fixtures/test.fixture";

test.describe("TC-004: Fields frontend integration with mocked data", () => {
  test("renders mocked fields list and calculates total area", async ({
    authenticatedPage,
    staffFieldsPage,
  }) => {
    await mockGetFields(authenticatedPage, {
      status: 200,
      body: MOCK_FIELDS_SUCCESS_BODY,
    });

    await staffFieldsPage.goto();

    for (const field of MOCK_FIELDS_DATASET) {
      const fieldItem = staffFieldsPage.fieldItemByName(field.name);
      await expect(fieldItem).toBeVisible();
      await expect(fieldItem).toContainText(String(field.area));
    }

    await expect(staffFieldsPage.fieldsStats).toContainText(
      `Fields: ${MOCK_FIELDS_DATASET.length} | Total Area: ${MOCK_FIELDS_EXPECTED_TOTAL_AREA} ha`,
    );
  });

  test("renders empty state when fields API returns an empty list", async ({
    authenticatedPage,
    staffFieldsPage,
  }) => {
    await mockGetFields(authenticatedPage, {
      status: 200,
      body: MOCK_FIELDS_EMPTY_BODY,
    });

    await staffFieldsPage.goto();

    await expect(staffFieldsPage.fieldsList).toContainText("No fields found.");
    await expect(staffFieldsPage.fieldsStats).toContainText("Fields: 0 | Total Area: 0 ha");
  });
});
