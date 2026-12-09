import {
  MOCK_FIELDS_EMPTY_BODY,
  MOCK_FIELDS_EXPECTED_TOTAL_AREA,
  MOCK_FIELDS_SUCCESS_BODY,
} from "@data/fields.mock";
import { expect, test } from "@fixtures/test.fixture";

test.describe("TC-004: Fields frontend integration with mocked data", () => {
  test("renders mocked fields list and calculates total area", async ({
    authenticatedPage,
    staffFieldsPage,
  }) => {
    await authenticatedPage.route("**/api/v1/fields", async (route) => {
      if (route.request().method() !== "GET") {
        await route.fallback();
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_FIELDS_SUCCESS_BODY),
      });
    });

    await staffFieldsPage.goto();

    await expect(staffFieldsPage.fieldItemByName("Sunny Wheat Field")).toBeVisible();
    await expect(staffFieldsPage.fieldItemByName("Sunny Wheat Field")).toContainText("12.5");
    await expect(staffFieldsPage.fieldItemByName("River Valley Orchard")).toBeVisible();
    await expect(staffFieldsPage.fieldItemByName("River Valley Orchard")).toContainText("7.5");
    await expect(staffFieldsPage.fieldsStats).toContainText(
      `Fields: 2 | Total Area: ${MOCK_FIELDS_EXPECTED_TOTAL_AREA} ha`,
    );
  });

  test("renders empty state when fields API returns an empty list", async ({
    authenticatedPage,
    staffFieldsPage,
  }) => {
    await authenticatedPage.route("**/api/v1/fields", async (route) => {
      if (route.request().method() !== "GET") {
        await route.fallback();
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_FIELDS_EMPTY_BODY),
      });
    });

    await staffFieldsPage.goto();

    await expect(staffFieldsPage.fieldsList).toContainText("No fields found.");
    await expect(staffFieldsPage.fieldsStats).toContainText("Fields: 0 | Total Area: 0 ha");
  });
});
