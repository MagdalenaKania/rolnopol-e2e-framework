---
name: add-playwright-test
description: Step-by-step workflow for adding a new UI, API, or mocked frontend integration test to the Rolnopol Playwright framework.
---

# Add a Playwright Test

Follow this procedure whenever implementing a new test case in the framework.

## 1. Review Specification & Existing Abstractions

1. Read `docs/TEST_CASES.md` to confirm the business goal, preconditions, and expected assertions for the target test ID (`TC-XXX`).
2. Inspect existing Page Objects (`src/pages/`), components (`src/components/`), API clients (`src/api/`), fixtures (`src/fixtures/`), and data factories (`src/data/`) to reuse existing building blocks before creating new ones.

## 2. Implement Missing Layer Abstractions First

- **UI / Integration tests:** Add new locators and user-facing actions to the relevant Page Object in `src/pages/` (or component in `src/components/`). Prefer `getByRole`, `getByLabel`, and `getByTestId`.
- **API tests / Hybrid setup:** Add typed endpoint methods to `src/api/` extending `BaseApiClient`.
- **Test data / Mocks:** Add unique data builders or deterministic mock payloads in `src/data/`.
- **Dependency Injection:** Expose new Page Objects or API clients through `src/fixtures/` if needed by specs.

## 3. Write the Test Spec

1. Place the spec in the matching directory:
   - `tests/ui/*.spec.ts` for browser E2E journeys
   - `tests/api/*.api.spec.ts` for REST API tests
   - `tests/integration/*.spec.ts` for frontend tests using `page.route()` mocks
2. Ensure full parallel isolation (`fullyParallel: true`) by provisioning unique per-test users/data.
3. Register `page.route()` handlers before `page.goto()` for integration tests.
4. Use web-first `await expect(...)` assertions only — never `page.waitForTimeout()`.

## 4. Update Living Documentation & Verify

1. Update `docs/TEST_CASES.md` (set `Status` to `Implemented`, link the `.spec.ts` path, and record any SUT behavior notes).
2. Run quality gates and tests:
   - `npm run typecheck`
   - `npm run lint`
   - `npm run format:check`
   - `npm test`
