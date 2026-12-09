# Architecture Overview

This document describes the architecture, layer boundaries, and key engineering decisions for the **Rolnopol E2E & API Test Automation Framework** targeting [jaktestowac/rolnopol](https://github.com/jaktestowac/rolnopol).

## Layered Architecture

The framework enforces strict separation between test specifications, reusable domain abstractions, environment configuration, and test data generation.

```mermaid
flowchart TD
    T["tests/ (ui, api, integration)"] --> F["src/fixtures/ (Custom Playwright Fixtures & DI)"]
    F --> P["src/pages/ (Page Object Model)"]
    F --> C["src/components/ (Shared UI Components)"]
    F --> A["src/api/ (Typed REST API Clients)"]
    F --> D["src/data/ (Data Factories & Mock Payloads)"]
    P --> C
    P --> CFG["src/config/ (Zod-validated Env Config)"]
    A --> CFG
    T --> D
    P --> SUT["Rolnopol SUT (localhost:3000)"]
    A --> SUT
```

## Directory Responsibilities & Boundary Rules

| Layer                 | Directory                                       | Responsibility                                                                                | Strict Rules                                                                                                                             |
| :-------------------- | :---------------------------------------------- | :-------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Specs**        | `tests/ui/`, `tests/api/`, `tests/integration/` | Express business scenarios and assertions.                                                    | Never access `process.env` directly; never place raw CSS/XPath selectors in spec files; always receive dependencies via custom fixtures. |
| **Fixtures (DI)**     | `src/fixtures/`                                 | Compose Page Objects, API clients, and isolated authenticated contexts per test.              | Ensure every test runs with fresh, isolated state suitable for `fullyParallel: true`.                                                    |
| **Page Objects**      | `src/pages/`                                    | Encapsulate page navigation, locators, and user actions (`BasePage` + domain pages).          | Expose semantic user actions and locator getters; keep assertions in test specs (except navigation/page-ready guards).                   |
| **UI Components**     | `src/components/`                               | Reusable cross-page UI elements (e.g., navigation bar, modals, notifications).                | Composed inside Page Objects to avoid duplicating locators across pages.                                                                 |
| **API Clients**       | `src/api/`                                      | Typed HTTP wrappers over Playwright's `APIRequestContext` (`BaseApiClient` + domain clients). | Used both as the primary client in `tests/api/` and for fast state seeding in UI tests.                                                  |
| **Test Data & Mocks** | `src/data/`                                     | Unique data factories (builders) and deterministic mock payloads/error responses.             | Generate unique identifiers per test invocation (`crypto.randomUUID()` / timestamp + counter) to prevent parallel collisions.            |
| **Configuration**     | `src/config/`                                   | Environment loading and schema validation (`dotenv` + `zod`).                                 | Fail fast at startup if required configuration is missing or malformed.                                                                  |

## Architecture Decision Records (ADRs)

### ADR-001: Playwright + Strict TypeScript with Path Aliases

- **Context:** The project requires multi-layer coverage (UI E2E, REST API, and network-mocked frontend integration) with strong maintainability and IDE ergonomics.
- **Decision:** Use Playwright Test with TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) and clean path aliases (`@config/*`, `@api/*`, `@pages/*`, `@components/*`, `@fixtures/*`, `@data/*`).
- **Consequences:** Compile-time safety catches contract and refactoring regressions early before tests execute.

### ADR-002: Page Object Model + Playwright Custom Fixtures (Dependency Injection)

- **Context:** Instantiating Page Objects and API clients manually inside `beforeEach` hooks duplicates boilerplate and makes per-test isolation error-prone under parallel execution.
- **Decision:** Extend Playwright's `test.extend()` in `src/fixtures/` to inject `BasePage`/domain Page Objects, typed API clients, and pre-authenticated browser contexts.
- **Consequences:** Tests remain concise, declarative, and completely decoupled from setup plumbing.

### ADR-003: Zod-Validated Environment Configuration

- **Context:** Unvalidated `process.env` lookups lead to silent `undefined` values and confusing runtime failures.
- **Decision:** Centralize all environment variables in `src/config/env.ts` validated via `zod`, backed by `.env.example`.
- **Consequences:** Invalid configuration fails immediately with actionable schema error messages.

### ADR-004: Static Analysis, Formatting, and Git Hooks

- **Context:** Commercial repositories require consistent code style and Playwright-specific anti-pattern prevention.
- **Decision:** Enforce `ESLint` (`typescript-eslint` + `eslint-plugin-playwright`) and `Prettier` across all source and test files, automated locally with `husky` + `lint-staged` and verified in CI.
- **Consequences:** Anti-patterns such as `waitForTimeout`, missing `await` on assertions, or unused variables are blocked before merge.

### ADR-005: Deterministic CI Runtime vs. Assistive MCP/AI Tooling

- **Context:** AI coding assistants benefit from live browser inspection via MCP, whereas CI/CD pipelines must be fast, deterministic, and free of external LLM dependencies.
- **Decision:**
  - **Authoring / Debugging:** Provide portable `.mcp.json` configuring `@playwright/mcp` and the remote GitHub MCP server (referencing `${GITHUB_PERSONAL_ACCESS_TOKEN}` with zero hardcoded secrets) alongside `AGENTS.md` and `.agents/skills/` to assist developers with locator discovery, CI triage, and flaky-test debugging.
  - **CI Execution:** Boot `jaktestowac/rolnopol` directly inside the GitHub Actions runner on `http://localhost:3000` and execute purely deterministic Playwright specs.
- **Consequences:** Zero cold-start flakiness from external free-tier hosting, clean per-run JSON database state, and zero runtime coupling to AI tooling.
