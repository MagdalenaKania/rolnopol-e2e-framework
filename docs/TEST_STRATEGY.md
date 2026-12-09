# Test Strategy

This document defines the testing approach, quality gates, data management, and synchronization rules for the **Rolnopol** automation suite.

## 1. Test Pyramid & Scope

The suite intentionally covers three complementary layers using a unified Playwright runner:

1. **REST API Tests (`tests/api/`)**
   - Verify HTTP status codes, authorization enforcement (`401` without valid token), CRUD workflows, and response payload contracts directly against `/api/v1/*`.
   - Fast execution and direct verification of backend business rules.
2. **Frontend Integration Tests with Network Mocks (`tests/integration/`)**
   - Intercept `/api/v1/*` requests with `page.route()` to test UI behavior under deterministic backend responses:
     - Controlled domain payloads (verifying DOM rendering and client-side calculations).
     - Empty states (`[]`).
     - Server/network errors (`500` responses) to verify graceful UI error handling without unhandled page crashes.
3. **UI End-to-End Tests (`tests/ui/`)**
   - Validate critical user journeys end-to-end against the real Rolnopol backend and browser DOM.
   - Use **hybrid API + UI setup** when authentication or prerequisite entities are not the primary focus of the test (e.g., provisioning an isolated user via `POST /api/v1/register` before testing `/staff-fields.html`).

## 2. Parallel Execution & Test Data Management

- **Full Parallelism:** `fullyParallel: true` is enabled in `playwright.config.ts`.
- **Zero Shared Mutable State:** Tests must never depend on pre-seeded global demo accounts (`demo@example.com`, etc.) for mutating scenarios.
- **Per-Test Isolation:**
  - Each test generates unique user credentials and domain payloads via factory functions in `src/data/` (e.g., `createUniqueUser()`, `createFieldPayload()`).
  - Because Rolnopol scopes `/api/v1/fields`, `/api/v1/staff`, and `/api/v1/animals` to `req.user.userId`, registering a fresh user per test guarantees 100% data isolation across parallel workers.

## 3. Locator & Synchronization Policy

- **Locator Priority Order:**
  1. `getByRole(...)` (accessible roles and names)
  2. `getByLabel(...)` / `getByPlaceholder(...)` (form controls)
  3. `getByTestId(...)` (explicit `data-testid` attributes present in Rolnopol templates)
  4. Semantic CSS IDs (`#fieldsList`, `#fieldsStats`) only where Rolnopol lacks `data-testid` or ARIA labels — encapsulated strictly inside Page Objects.
- **Web-First Assertions:** Always use auto-retrying Playwright assertions (`await expect(locator).toBeVisible()`, `await expect(locator).toContainText(...)`).
- **Banned Patterns:** `page.waitForTimeout(...)` and arbitrary sleeps are strictly prohibited (enforced by `eslint-plugin-playwright`). Wait on network responses or visible UI state transitions instead.

## 4. Network Mocking Strategy

- Scope `page.route()` tightly to the exact endpoint under test (e.g., `**/api/v1/fields`) and register routes **before** navigating to the target page so initial `onLoad` fetches are intercepted cleanly.
- Assert both the rendered UI state and absence of uncaught `pageerror` exceptions.

## 5. CI/CD Quality Gates & Reporting

Every Pull Request targeting `main` and every push to `main` triggers `.github/workflows/ci.yml`:

1. **Static Quality Gate (`quality` job):**
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run lint` (`eslint`)
   - `npm run format:check` (`prettier --check`)
2. **Regression Execution (`e2e-tests` job):**
   - Checks out `jaktestowac/rolnopol`, installs dependencies, starts the SUT on `http://localhost:3000`, and polls `/api/v1/healthcheck` until healthy.
   - Runs **all implemented Playwright tests** incrementally (Stage 4: 1/5 → Stage 5: 2/5 → Stage 6: 3/5 → Stage 7: 4/5 → Stage 8: 5/5).
   - Uploads the Playwright HTML report (always) and traces/screenshots/videos (on failure) as GitHub Actions artifacts.
