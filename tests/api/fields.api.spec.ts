import {
  apiErrorResponseSchema,
  fieldItemResponseSchema,
  FieldsApiClient,
  fieldsListResponseSchema,
} from "@api/fields.api-client";
import { createFieldPayload } from "@data/field.factory";
import { expect, test } from "@fixtures/test.fixture";

test.describe("Fields REST API", () => {
  test("TC-003: enforces authorization and supports full CRUD lifecycle on /api/v1/fields", async ({
    playwright,
    fieldsApi,
    authenticatedUser,
  }) => {
    await test.step("1. Reject unauthenticated GET with 401", async () => {
      const anonContext = await playwright.request.newContext();
      try {
        const anonFieldsApi = new FieldsApiClient(anonContext);
        const unauthResponse = await anonFieldsApi.list();
        expect(unauthResponse.status()).toBe(401);
        const unauthBody = apiErrorResponseSchema.parse(await unauthResponse.json());
        expect(unauthBody.error).toBe("Access token required");
      } finally {
        await anonContext.dispose();
      }
    });

    await test.step("2. Reject invalid token with 403", async () => {
      const invalidTokenResponse = await fieldsApi.list("invalid-token-value");
      expect(invalidTokenResponse.status()).toBe(403);
      const invalidTokenBody = apiErrorResponseSchema.parse(await invalidTokenResponse.json());
      expect(invalidTokenBody.error).toBe("Invalid or expired token");
    });

    const initialField = createFieldPayload();
    let fieldId = 0;

    await test.step("3. Create a farm field (POST 201)", async () => {
      const createResponse = await fieldsApi.create(initialField, authenticatedUser.token);
      expect(createResponse.status()).toBe(201);

      const createBody = fieldItemResponseSchema.parse(await createResponse.json());
      expect(createBody.data.name).toBe(initialField.name);
      expect(createBody.data.area).toBe(initialField.area);
      fieldId = createBody.data.id;
    });

    await test.step("4. Read created field from list (GET 200)", async () => {
      const listResponse = await fieldsApi.list(authenticatedUser.token);
      expect(listResponse.status()).toBe(200);

      const listBody = fieldsListResponseSchema.parse(await listResponse.json());
      expect(listBody.data).toContainEqual(
        expect.objectContaining({
          id: fieldId,
          name: initialField.name,
          area: initialField.area,
        }),
      );
    });

    await test.step("5. Update field and verify persistence (PUT 200)", async () => {
      const updatedPayload = createFieldPayload({ area: 24.75 });
      const updateResponse = await fieldsApi.update(
        fieldId,
        updatedPayload,
        authenticatedUser.token,
      );
      expect(updateResponse.status()).toBe(200);

      const updateBody = fieldItemResponseSchema.parse(await updateResponse.json());
      expect(updateBody.data).toMatchObject({
        id: fieldId,
        name: updatedPayload.name,
        area: updatedPayload.area,
      });

      const listAfterUpdateResponse = await fieldsApi.list(authenticatedUser.token);
      expect(listAfterUpdateResponse.status()).toBe(200);
      const listAfterUpdateBody = fieldsListResponseSchema.parse(
        await listAfterUpdateResponse.json(),
      );
      expect(listAfterUpdateBody.data).toContainEqual(
        expect.objectContaining({
          id: fieldId,
          name: updatedPayload.name,
          area: updatedPayload.area,
        }),
      );
    });

    await test.step("6. Reject invalid field ID format (DELETE 400)", async () => {
      const invalidIdResponse = await fieldsApi.remove("invalid-id", authenticatedUser.token);
      expect(invalidIdResponse.status()).toBe(400);
      const invalidIdBody = apiErrorResponseSchema.parse(await invalidIdResponse.json());
      expect(invalidIdBody.error).toMatch(/Invalid id format/i);
    });

    await test.step("7. Delete field and verify removal (DELETE 200)", async () => {
      const deleteResponse = await fieldsApi.remove(fieldId, authenticatedUser.token);
      expect(deleteResponse.status()).toBe(200);

      const listAfterDeleteResponse = await fieldsApi.list(authenticatedUser.token);
      expect(listAfterDeleteResponse.status()).toBe(200);
      const listAfterDeleteBody = fieldsListResponseSchema.parse(
        await listAfterDeleteResponse.json(),
      );
      expect(listAfterDeleteBody.data.some((item) => item.id === fieldId)).toBe(false);
    });
  });
});
