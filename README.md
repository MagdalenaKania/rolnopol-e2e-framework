# Rolnopol E2E & API Test Automation Framework

[![CI — Quality & Playwright Tests](https://github.com/MagdalenaKania/rolnopol-e2e-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/MagdalenaKania/rolnopol-e2e-framework/actions/workflows/ci.yml)

Modern, scalable Playwright + TypeScript test automation framework built for **[jaktestowac/rolnopol](https://github.com/jaktestowac/rolnopol)**. Designed following commercial engineering standards with strict layer separation, parallel-safe test isolation, typed REST clients, network-mocked frontend integration tests, static quality gates, and automated GitHub Actions CI/CD regression.

---

## Tech Stack & Architectural Decisions

| Area                   | Choice                                                                                       | Rationale                                                                                                                                           |
| :--------------------- | :------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Runner**        | Playwright Test (`@playwright/test`)                                                         | Unified runner for browser UI E2E, browserless REST API tests, and `page.route()` frontend integration tests with native trace/video diagnostics.   |
| **Language**           | TypeScript (`strict: true`, path aliases)                                                    | Compile-time safety for API contracts, POM interfaces, and fixtures (`@config/*`, `@api/*`, `@pages/*`, `@components/*`, `@fixtures/*`, `@data/*`). |
| **Design Pattern**     | POM + Components + Custom Fixtures (`test.extend()`)                                         | Encapsulates selectors in `src/pages/` and `src/components/`, injecting isolated dependencies directly into tests.                                  |
| **Environment Config** | `dotenv` + `zod` (`src/config/env.ts`)                                                       | Fail-fast schema validation on startup; test specs never read `process.env` directly.                                                               |
| **Test Data & Mocks**  | Factories (`crypto.randomUUID()`) + Mock Payloads (`src/data/`)                              | Enables `fullyParallel: true` without shared mutable state or collisions across parallel workers.                                                   |
| **Code Quality**       | ESLint 9 (`typescript-eslint` + `eslint-plugin-playwright`), Prettier, Husky + `lint-staged` | Blocks `any`, unused variables, and Playwright anti-patterns (`waitForTimeout`, missing assertion `await`s) locally and in CI.                      |
| **CI/CD**              | GitHub Actions (`.github/workflows/ci.yml`) + `Protect main` ruleset                         | Boots a fresh `jaktestowac/rolnopol` instance on every PR/push to `main` and runs full regression after static quality gates pass.                  |

Deep-dive documentation:

- [Architecture & ADRs](docs/ARCHITECTURE.md)
- [Test Strategy](docs/TEST_STRATEGY.md)
- [Test Case Specifications (Living Docs)](docs/TEST_CASES.md)

---

## Project Structure

```text
.
├── .agents/skills/                     # Reusable AI agent workflows (add-playwright-test, debug-flaky-test)
├── .github/workflows/ci.yml            # Two-stage CI pipeline (quality checks + Rolnopol SUT + Playwright)
├── .husky/pre-commit                   # Local pre-commit hook (lint-staged + tsc --noEmit)
├── docs/
│   ├── ARCHITECTURE.md                 # Layered diagram, boundary rules, and ADRs
│   ├── TEST_STRATEGY.md                # Test pyramid, parallel isolation, locator & mocking policies
│   └── TEST_CASES.md                   # Living specification & implementation notes for TC-001..TC-005
├── src/
│   ├── api/                            # Typed HTTP clients extending BaseApiClient (Auth, Fields)
│   ├── components/                     # Shared UI components (NavbarComponent)
│   ├── config/                         # Zod-validated environment configuration (env.ts)
│   ├── data/                           # Unique data factories (user, field) & deterministic mock payloads
│   ├── fixtures/                       # Custom Playwright fixtures (DI + per-test isolated auth)
│   └── pages/                          # Page Object Model classes (Base, Register, Login, StaffFields)
├── tests/
│   ├── api/                            # Browserless REST API tests (*.api.spec.ts)
│   ├── integration/                    # Frontend integration tests with page.route() mocks
│   └── ui/                             # End-to-end browser tests
├── .env.example                        # Environment configuration template
├── .mcp.json                           # Portable MCP config (@playwright/mcp + GitHub MCP)
├── AGENTS.md                           # Engineering rules and Definition of Done for AI assistants
├── eslint.config.mjs                   # ESLint 9 flat config with Playwright & TypeScript strict rules
├── playwright.config.ts                # Parallel execution, chromium & api projects, reporters, traces
└── tsconfig.json                       # Strict TypeScript config with path aliases
```

---

## Test Coverage Matrix

The suite covers **5 business scenarios (6 executable test cases)** across three complementary layers:

| ID       | Layer                             | Scenario                                                                                    | Target                                      | Spec File                                                                                  |
| :------- | :-------------------------------- | :------------------------------------------------------------------------------------------ | :------------------------------------------ | :----------------------------------------------------------------------------------------- |
| `TC-001` | UI E2E                            | User registration and login critical path with session cookies & navbar state               | `/register.html`, `/login.html`             | [tests/ui/auth.spec.ts](tests/ui/auth.spec.ts)                                             |
| `TC-002` | UI E2E (Hybrid API + UI)          | API user provisioning + UI field creation, live `Total Area` stats & reload persistence     | `/staff-fields.html`                        | [tests/ui/fields-management.spec.ts](tests/ui/fields-management.spec.ts)                   |
| `TC-003` | REST API                          | Auth enforcement (`401`/`403`), full `POST`/`GET`/`PUT`/`DELETE` CRUD & `400` ID validation | `/api/v1/fields`                            | [tests/api/fields.api.spec.ts](tests/api/fields.api.spec.ts)                               |
| `TC-004` | Frontend Integration (Mock Data)  | Deterministic mocked field list (`20 ha` aggregation) & empty state (`No fields found.`)    | `/staff-fields.html` (`GET /api/v1/fields`) | [tests/integration/fields-mock-data.spec.ts](tests/integration/fields-mock-data.spec.ts)   |
| `TC-005` | Frontend Integration (Mock Error) | Graceful UI fallback on HTTP `500`, enabled controls & zero uncaught `pageerror` exceptions | `/staff-fields.html` (`GET /api/v1/fields`) | [tests/integration/fields-mock-error.spec.ts](tests/integration/fields-mock-error.spec.ts) |

---

## Getting Started (Running Locally)

### Prerequisites

- **Node.js** `22+` and **npm** `10+`
- Git

### 1. Start the Rolnopol Application (SUT)

In a separate terminal, clone and boot `jaktestowac/rolnopol`:

```bash
git clone https://github.com/jaktestowac/rolnopol.git
cd rolnopol
npm ci
npm start
```

Verify the application is healthy on `http://localhost:3000`:

```bash
curl -fsS http://localhost:3000/api/v1/healthcheck
```

> **Note:** Rolnopol validates both `dependencies` and `devDependencies` at startup, so install with `npm ci` (without `--omit=dev`).

### 2. Install the Test Framework

```bash
git clone https://github.com/MagdalenaKania/rolnopol-e2e-framework.git
cd rolnopol-e2e-framework
cp .env.example .env
npm ci
npx playwright install chromium
```

### 3. Run Tests & Quality Checks

```bash
# Run the complete regression suite in parallel (UI + API + Integration)
npm test

# Run individual test layers
npm run test:ui
npm run test:api
npm run test:integration

# Open the HTML test report
npm run report

# Run static quality gates
npm run typecheck
npm run lint
npm run format:check
```

---

## Environment Configuration & Scripts

### Environment Variables (`.env`)

Validated on startup by `src/config/env.ts` (`zod`):

| Variable       | Default                 | Description                                                                    |
| :------------- | :---------------------- | :----------------------------------------------------------------------------- |
| `BASE_URL`     | `http://localhost:3000` | Base URL of the running Rolnopol instance.                                     |
| `API_BASE_URL` | `${BASE_URL}/api/v1`    | Base URL for REST API clients (`BaseApiClient`).                               |
| `TEST_ENV`     | `local`                 | Execution profile (`local` \| `ci` \| `staging`).                              |
| `HEADLESS`     | `true`                  | Set to `false` to run Chromium visibly.                                        |
| `CI`           | `false`                 | Enables CI retries (`2`), worker cap (`2`), `forbidOnly`, and GitHub reporter. |

### Available npm Scripts

| Script                                    | Purpose                                                      |
| :---------------------------------------- | :----------------------------------------------------------- |
| `npm test`                                | Run all Playwright projects (`chromium` and `api`).          |
| `npm run test:ui`                         | Run UI E2E tests (`tests/ui`).                               |
| `npm run test:api`                        | Run browserless REST API tests (`tests/api`).                |
| `npm run test:integration`                | Run mocked frontend integration tests (`tests/integration`). |
| `npm run test:headed`                     | Run Playwright tests in headed browser mode.                 |
| `npm run test:debug`                      | Launch Playwright Inspector for step-by-step debugging.      |
| `npm run report`                          | Serve the generated Playwright HTML report.                  |
| `npm run typecheck`                       | Run TypeScript compiler check (`tsc --noEmit`).              |
| `npm run lint` / `npm run lint:fix`       | Run ESLint (with optional auto-fix).                         |
| `npm run format` / `npm run format:check` | Format or verify formatting with Prettier.                   |

---

## CI/CD & Commercial Git Workflow

This repository was developed incrementally using GitHub Flow (`feature branch` → `Pull Request` → `CI regression` → `merge to main`):

1. **Two-stage pipeline (`.github/workflows/ci.yml`):**
   - **`Static Analysis & Formatting` (`quality`):** runs `npm run typecheck`, `npm run lint`, and `npm run format:check`.
   - **`Playwright Tests (Rolnopol)` (`e2e-tests`):** checks out `jaktestowac/rolnopol`, starts the server inside the runner, waits for `/api/v1/healthcheck`, runs the full regression suite (`npm test`), and uploads `playwright-report` (always), `test-results` traces/screenshots (on failure), and `rolnopol-logs` (on failure).
2. **Branch Protection (`Protect main`):**
   - `main` requires Pull Requests and green **`Static Analysis & Formatting`** + **`Playwright Tests (Rolnopol)`** status checks before merging, alongside force-push and branch deletion protection.
3. **Smart Docs-Only Optimization:**
   - Instead of `paths-ignore` (which would leave Required status checks pending forever on docs-only PRs), `e2e-tests` inspects changed files inside the job: when only `*.md` or `docs/**` files change, it skips SUT startup and Playwright execution while still reporting a green check (and `quality` continues verifying Prettier formatting).

---

## AI-Assisted Engineering Tooling

To support modern AI-assisted QA workflows without compromising test determinism:

- **[AGENTS.md](AGENTS.md):** Defines architectural boundaries, locator hierarchy, parallel safety, and Definition of Done for coding assistants.
- **[.mcp.json](.mcp.json):** Portable configuration for `@playwright/mcp` (DOM/accessibility exploration) and the remote GitHub MCP server (referencing `${GITHUB_PERSONAL_ACCESS_TOKEN}` via env var — zero secrets stored in the repo).
- **[.agents/skills/](.agents/skills/):** Project-specific runbooks (`add-playwright-test` and `debug-flaky-test`).
- **Zero Runtime Coupling:** All Playwright tests executed locally and in CI are 100% deterministic TypeScript specs with no runtime dependency on LLMs or MCP servers.

---

## Assumptions & Limitations

- **Self-contained SUT lifecycle:** CI boots a fresh `jaktestowac/rolnopol` instance per run rather than targeting a free-tier remote deployment, preventing cold-start flakiness and cross-run JSON database drift. Remote targets remain supported via `BASE_URL` / `API_BASE_URL` in `.env`.
- **Browser matrix:** Configured for Desktop Chromium (`chromium` + `api` projects) to optimize CI feedback speed; additional browsers (`firefox`, `webkit`) can be added directly in `playwright.config.ts`.
- **Parallel isolation:** Every test registers an isolated user via `POST /api/v1/register` instead of mutating shared demo accounts (with automatic `DELETE /api/v1/users/profile` teardown in fixture cleanup), keeping `fullyParallel: true` safe.
- **SUT rate-limit awareness:** Rolnopol enforces a `100 requests / 30s` per-IP API rate limit (`RATE_LIMIT_MAX_REQUESTS = 100`), which is why CI caps execution at `workers: 2` and repeated stress runs (`--repeat-each`) should be scoped per spec or spaced across 30-second windows.
- **Observed SUT behaviors:**
  - `POST /api/v1/register` initializes user lifecycle data (~3s) followed by a ~2s client redirect delay before navigating to `/login.html` (`TC-001` asserts the success toast and allows a 10s URL transition timeout without arbitrary `waitForTimeout`).
  - `/staff-fields.html` (`staff-fields.js`) instantiates `ApiService` without `EventBus` and falls back to `"No fields found."` after `_renderFieldsPage()` completes, even when `GET /api/v1/fields` returns HTTP `500` (documented in `docs/TEST_CASES.md` under `TC-005`).
