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
