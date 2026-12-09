---
name: debug-flaky-test
description: Systematic triage workflow for diagnosing and fixing flaky Playwright UI, API, or mocked integration tests.
---

# Debug a Flaky Playwright Test

Use this workflow when a test passes intermittently or fails under parallel execution / CI.

## 1. Gather Evidence

1. Reproduce the failure with repeat runs and trace capture enabled:
   ```bash
   npx playwright test <path-to-spec> --repeat-each=5 --trace=on
   ```
2. Open the Playwright HTML report or trace (`npx playwright show-trace <trace.zip>`) to inspect:
   - Exact failing step and DOM snapshot before/after the action.
   - Network requests (`/api/v1/*` status codes, timing, or unexpected `401`/`429`/`500` responses).
   - Console warnings or uncaught `pageerror` events.

## 2. Check Common Root Causes

1. **Shared mutable state across parallel workers:** Verify the test creates its own unique user and entities via `src/data/` factories rather than reusing demo accounts.
2. **Race conditions / non-web-first assertions:** Replace imperative `.textContent()` / `.isVisible()` snapshots with auto-retrying `await expect(locator).toContainText(...)` / `toBeVisible()`.
3. **Late `page.route()` registration:** For mocked integration tests, confirm `page.route()` is registered _before_ `page.goto()`.
4. **Rolnopol startup or rate limiting:** Check whether the SUT is healthy (`GET /api/v1/healthcheck`) and whether rapid parallel requests hit Rolnopol's rate limiter middleware.
5. **Cookie / localStorage hydration:** When seeding auth via API for UI tests, verify both the browser cookie (`rolnopolToken`) and page navigation timing match what Rolnopol's frontend `ApiService` expects.

## 3. Verify the Fix

1. Confirm the fix passes reliably under full parallelism:
   ```bash
   npx playwright test <path-to-spec> --repeat-each=5 --workers=4
   ```
2. Run `npm run typecheck`, `npm run lint`, and `npm run format:check` before committing.
