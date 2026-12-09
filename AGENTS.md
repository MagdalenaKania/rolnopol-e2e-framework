# AGENTS.md — Engineering Guidelines for AI Coding Assistants

This repository contains the Playwright + TypeScript test automation framework for **Rolnopol** (`jaktestowac/rolnopol`). Follow these rules strictly when modifying or adding code.

## 1. Architecture & Layer Boundaries

- `src/config/`: Zod-validated environment configuration (`env.ts`). Never read `process.env` directly inside `tests/`, `src/pages/`, or `src/api/`.
- `src/api/`: Typed API clients extending `BaseApiClient` using Playwright's `APIRequestContext`.
- `src/pages/` & `src/components/`: Page Object Model classes extending `BasePage`. Keep selectors and UI interaction helpers here — never inside `tests/`.
- `src/fixtures/`: Custom Playwright fixtures (`test.extend()`) providing dependency injection and per-test isolation.
- `src/data/`: Unique test data factories (builders) and deterministic mock payloads.
- `tests/ui/`, `tests/api/`, `tests/integration/`: Test specs containing test steps and assertions only.

## 2. Playwright & TypeScript Standards

- TypeScript runs in `strict` mode with path aliases (`@config/*`, `@api/*`, `@pages/*`, `@components/*`, `@fixtures/*`, `@data/*`).
- **Locator priority:** `getByRole` > `getByLabel` / `getByPlaceholder` > `getByTestId` > semantic IDs/CSS encapsulated in Page Objects. Avoid fragile XPath and positional selectors.
- **No arbitrary sleeps:** Never use `page.waitForTimeout()`. Use web-first assertions (`await expect(...).toBeVisible()`) or wait on specific network responses.
- **Parallel safety (`fullyParallel: true`):** Every test must create its own isolated user/resources via `src/data/` factories and API setup. Never mutate shared demo accounts.
- **Network mocks:** Register `page.route()` handlers before `page.goto()` and scope patterns explicitly to `/api/v1/*`.

## 3. Living Documentation & Git Conventions

- Use **Conventional Commits** (`feat:`, `test:`, `docs:`, `chore:`, `ci:`, `refactor:`).
- When implementing or modifying a test case, update its status and notes in `docs/TEST_CASES.md`.
- Keep all code, comments, documentation, and commit messages in **English**.

## 4. Definition of Done

Before committing or opening a Pull Request, verify:

1. `npm run typecheck` passes with 0 errors.
2. `npm run lint` passes with 0 errors/warnings.
3. `npm run format:check` passes.
4. `npm test` passes against a running Rolnopol instance.
