import { type Page } from "@playwright/test";
import { type FieldEntity } from "@api/fields.api-client";

export const MOCK_FIELDS_DATASET: FieldEntity[] = [
  { id: 101, name: "Sunny Wheat Field", area: 12.5 },
  { id: 102, name: "River Valley Orchard", area: 7.5 },
];

export const MOCK_FIELDS_EXPECTED_TOTAL_AREA = 20;

export const MOCK_FIELDS_SUCCESS_BODY = {
  data: MOCK_FIELDS_DATASET,
};

export const MOCK_FIELDS_EMPTY_BODY = {
  data: [] as FieldEntity[],
};

export const MOCK_FIELDS_SERVER_ERROR_BODY = {
  error: "Simulated internal server error",
};

export interface MockGetFieldsOptions {
  status: number;
  body: unknown;
}

/**
 * Intercept GET /api/v1/fields with a deterministic mock response before navigation.
 */
export async function mockGetFields(page: Page, options: MockGetFieldsOptions): Promise<void> {
  await page.route("**/api/v1/fields", async (route) => {
    if (route.request().method() !== "GET") {
      await route.fallback();
      return;
    }

    await route.fulfill({
      status: options.status,
      contentType: "application/json",
      body: JSON.stringify(options.body),
    });
  });
}
