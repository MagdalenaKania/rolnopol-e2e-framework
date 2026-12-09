import { MOCK_FIELDS_SERVER_ERROR_BODY } from "@data/fields.mock";
import { expect, test } from "@fixtures/test.fixture";

test.describe("TC-005: Fields frontend integration error handling", () => {
  test("gracefully displays error state when fields API returns HTTP 500 without crashing", async ({
    authenticatedPage,
    staffFieldsPage,
  }) => {
    const pageErrors: Error[] = [];
    authenticatedPage.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await authenticatedPage.route("**/api/v1/fields", async (route) => {
      if (route.request().method() !== "GET") {
        await route.fallback();
        return;
      }

      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify(MOCK_FIELDS_SERVER_ERROR_BODY),
      });
    });

    const fieldsErrorResponsePromise = authenticatedPage.waitForResponse(
      (response) =>
        response.url().endsWith("/api/v1/fields") && response.request().method() === "GET",
    );

    await staffFieldsPage.goto();

    const fieldsErrorResponse = await fieldsErrorResponsePromise;
    expect(fieldsErrorResponse.status()).toBe(500);

    await expect(staffFieldsPage.fieldsStats).toContainText("Fields: 0 | Total Area: 0 ha");
    await expect(staffFieldsPage.fieldsList).not.toContainText("Loading...");
    await expect(staffFieldsPage.fieldsList).toContainText(
      /Simulated internal server error|No fields found\./,
    );
    await expect(staffFieldsPage.openAddFieldModalButton).toBeVisible();
    await expect(staffFieldsPage.openAddFieldModalButton).toBeEnabled();
    expect(pageErrors, "Expected zero uncaught runtime page errors on HTTP 500").toEqual([]);
  });
});
