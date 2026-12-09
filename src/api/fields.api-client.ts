import { type APIResponse } from "@playwright/test";
import { BaseApiClient } from "@api/base.api-client";
import { type FieldPayload } from "@data/field.factory";

export interface FieldEntity {
  id: number;
  userId?: number;
  name: string;
  area: number;
}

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
