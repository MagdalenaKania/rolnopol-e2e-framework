import { type ApiEnvelope } from "@api/auth.api-client";
import { type FieldEntity, FieldsApiClient } from "@api/fields.api-client";
import { createFieldPayload } from "@data/field.factory";
import { expect, test } from "@fixtures/test.fixture";

test.describe("Fields REST API", () => {
  test("TC-003: enforces authorization and supports full CRUD lifecycle on /api/v1/fields", async ({
    playwright,
    fieldsApi,
    authenticatedUser,
  }) => {
    // 1. Unauthorized access with a clean cookie-free context returns 401
    const anonContext = await playwright.request.newContext();
    try {
      const anonFieldsApi = new FieldsApiClient(anonContext);
      const unauthResponse = await anonFieldsApi.list();
      expect(unauthResponse.status()).toBe(401);
      const unauthBody = (await unauthResponse.json()) as ApiEnvelope<unknown>;
      expect(unauthBody.error).toBe("Access token required");
    } finally {
      await anonContext.dispose();
    }

    // 2. Invalid session token returns 403
    const invalidTokenResponse = await fieldsApi.list("invalid-token-value");
    expect(invalidTokenResponse.status()).toBe(403);
    const invalidTokenBody = (await invalidTokenResponse.json()) as ApiEnvelope<unknown>;
    expect(invalidTokenBody.error).toBe("Invalid or expired token");

    // 3. Create field (POST /api/v1/fields)
    const initialField = createFieldPayload();
    const createResponse = await fieldsApi.create(initialField, authenticatedUser.token);
    expect(createResponse.status()).toBe(201);

    const createBody = (await createResponse.json()) as ApiEnvelope<FieldEntity>;
    const createdField = createBody.data;
    expect(createdField).toBeDefined();
    expect(typeof createdField?.id).toBe("number");
    expect(createdField?.id).toBeGreaterThan(0);
    expect(createdField?.name).toBe(initialField.name);
    expect(createdField?.area).toBe(initialField.area);

    const fieldId = createdField!.id;

    // 4. Read fields (GET /api/v1/fields)
    const listResponse = await fieldsApi.list(authenticatedUser.token);
    expect(listResponse.status()).toBe(200);

    const listBody = (await listResponse.json()) as ApiEnvelope<FieldEntity[]>;
    expect(Array.isArray(listBody.data)).toBe(true);
    expect(listBody.data).toContainEqual(
      expect.objectContaining({
        id: fieldId,
        name: initialField.name,
        area: initialField.area,
      }),
    );

    // 5. Update field (PUT /api/v1/fields/:id)
    const updatedPayload = createFieldPayload({ area: 24.75 });
    const updateResponse = await fieldsApi.update(fieldId, updatedPayload, authenticatedUser.token);
    expect(updateResponse.status()).toBe(200);

    const updateBody = (await updateResponse.json()) as ApiEnvelope<FieldEntity>;
    expect(updateBody.data).toMatchObject({
      id: fieldId,
      name: updatedPayload.name,
      area: updatedPayload.area,
    });

    const listAfterUpdateResponse = await fieldsApi.list(authenticatedUser.token);
    expect(listAfterUpdateResponse.status()).toBe(200);
    const listAfterUpdateBody = (await listAfterUpdateResponse.json()) as ApiEnvelope<
      FieldEntity[]
    >;
    expect(listAfterUpdateBody.data).toContainEqual(
      expect.objectContaining({
        id: fieldId,
        name: updatedPayload.name,
        area: updatedPayload.area,
      }),
    );

    // 6. Negative ID validation (DELETE /api/v1/fields/invalid-id)
    const invalidIdResponse = await fieldsApi.remove("invalid-id", authenticatedUser.token);
    expect(invalidIdResponse.status()).toBe(400);
    const invalidIdBody = (await invalidIdResponse.json()) as ApiEnvelope<unknown>;
    expect(invalidIdBody.error).toMatch(/Invalid id format/i);

    // 7. Delete field (DELETE /api/v1/fields/:id) and confirm removal
    const deleteResponse = await fieldsApi.remove(fieldId, authenticatedUser.token);
    expect(deleteResponse.status()).toBe(200);

    const listAfterDeleteResponse = await fieldsApi.list(authenticatedUser.token);
    expect(listAfterDeleteResponse.status()).toBe(200);
    const listAfterDeleteBody = (await listAfterDeleteResponse.json()) as ApiEnvelope<
      FieldEntity[]
    >;
    expect(listAfterDeleteBody.data?.some((item) => item.id === fieldId)).toBe(false);
  });
});
