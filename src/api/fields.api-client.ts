import { type APIResponse } from "@playwright/test";
import { z } from "zod";
import { BaseApiClient } from "@api/base.api-client";
import { type FieldPayload } from "@data/field.factory";

export const fieldEntitySchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive().optional(),
  name: z.string().min(1),
  area: z.number().positive(),
});

export const fieldItemResponseSchema = z.object({
  data: fieldEntitySchema,
  message: z.string().optional(),
});

export const fieldsListResponseSchema = z.object({
  data: z.array(fieldEntitySchema),
});

export const apiErrorResponseSchema = z.object({
  error: z.string().min(1),
});

export type FieldEntity = z.infer<typeof fieldEntitySchema>;

export type UpdateFieldPayload = Partial<FieldPayload>;

/**
 * Typed REST client for Rolnopol /api/v1/fields endpoints.
 */
export class FieldsApiClient extends BaseApiClient {
  async list(token?: string): Promise<APIResponse> {
    return this.get("/fields", { token });
  }

  async create(payload: FieldPayload, token?: string): Promise<APIResponse> {
    return this.post("/fields", { data: payload, token });
  }

  async update(
    id: number | string,
    payload: UpdateFieldPayload,
    token?: string,
  ): Promise<APIResponse> {
    return this.put(`/fields/${id}`, { data: payload, token });
  }

  async remove(id: number | string, token?: string): Promise<APIResponse> {
    return this.delete(`/fields/${id}`, { token });
  }
}
