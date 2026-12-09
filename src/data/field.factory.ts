import { randomUUID } from "node:crypto";

export interface FieldPayload {
  name: string;
  area: number;
}

/**
 * Build a unique farm field payload compliant with Rolnopol validation constraints.
 */
export function createFieldPayload(overrides?: Partial<FieldPayload>): FieldPayload {
  const shortId = randomUUID().replace(/-/g, "").slice(0, 6);

  return {
    name: `North Meadow ${shortId}`,
    area: 12.5,
    ...overrides,
  };
}
