import { randomUUID } from "node:crypto";
import { type RegisterPayload } from "@api/auth.api-client";

/**
 * Build unique user credentials isolated for a single test execution.
 */
export function createUniqueUser(overrides?: Partial<RegisterPayload>): RegisterPayload {
  const shortId = randomUUID().replace(/-/g, "").slice(0, 8);

  return {
    email: `farmer.${shortId}@rolnopol.test`,
    displayedName: `Farmer ${shortId}`,
    password: `Pass_${shortId}!`,
    ...overrides,
  };
}
