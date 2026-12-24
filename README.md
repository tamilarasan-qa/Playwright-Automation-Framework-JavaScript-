# Playwright Automation Framework

## Overview

This repository contains Playwright JavaScript automation organized with the
Page Object Model. It includes functional, smoke, sanity, regression,
read-only end-to-end and cross-browser coverage. Examples that reference CMMS
workflows should be adapted to an authorized test environment.

## Technology

- JavaScript and Node.js
- Playwright Test
- Page Object Model
- Chromium, Firefox and Playwright WebKit
- GitHub Actions

## Framework structure

- `pages/` — Page Objects.
- `tests/` — Playwright specs.
- `test-data/` — environment-driven and synthetic test data.
- `scripts/run-cmms-tests.js` — allowlisted suite runner.
- `playwright-reports/` — suite-specific HTML reports.
- `docs/` — framework classification and supporting documentation.

## Installation

```powershell
npm ci
npx playwright install chromium firefox webkit
```

On Linux CI, browser dependencies may require:

```bash
npx playwright install --with-deps chromium firefox webkit
```

## Environment configuration

Use approved environment variables or secret storage. Do not commit `.env` or
authentication state.

```text
CMMS_BASE_URL=<authorized-test-base-url>
CMMS_EMAIL=<test-account-email>
CMMS_PASSWORD=<test-account-password>
```

State-changing lifecycle execution is disabled unless explicitly authorized;
`CMMS_E2E_AUTHORIZED` must not be enabled for ordinary local or CI execution.

## Test types

- **Functional:** module behavior and UI validation.
- **Smoke:** critical login/navigation/page availability.
- **Sanity:** focused module-level change validation.
- **Regression:** broader audited read-only coverage.
- **Read-only E2E:** permission and lifecycle surface inspection without
  changing business records.
- **Cross-browser:** selected critical, browser-compatible scenarios.

Tags include `@cmms`, `@smoke`, `@sanity`, `@regression`, `@e2e`,
`@crossbrowser`, `@readonly`, `@state-changing`, and module tags. Read-only
runners always exclude `@state-changing`.

## CMMS test classification

State-changing tests must be separately classified and excluded from read-only
execution. Default executable CMMS suites are read-only and require current
environment-owner authorization before live application access.

See [docs/cmms-test-classification.md](docs/cmms-test-classification.md).

## NPM commands

- `npm run test:cmms:smoke`
- `npm run test:cmms:sanity`
- `npm run test:cmms:regression`
- `npm run test:cmms:e2e`
- `npm run test:cmms:crossbrowser`
- `npm run test:cmms:chromium`
- `npm run test:cmms:firefox`
- `npm run test:cmms:webkit`
- `npm run test:cmms:headed`
- `npm run test:cmms:report`
- `npm run report:cmms:smoke`
- `npm run report:cmms:sanity`
- `npm run report:cmms:regression`
- `npm run report:cmms:e2e`
- `npm run report:cmms:chromium`
- `npm run report:cmms:firefox`
- `npm run report:cmms:webkit`
- `npm run report:cmms:crossbrowser`

The browser-specific scripts select cross-browser-tagged, read-only tests and
exclude state-changing tests. One worker and no retries are used for these
commands.

## Latest verified results

- Smoke: 18 passed.
- Sanity: 26 passed.
- Previous regression: 98 passed, 1 skipped, 0 failed.
- Latest regression run: 97 passed, 1 failed, 1 skipped.
- Read-only E2E: 9 passed, 1 skipped.
- Chromium compatibility: 14 passed.
- Firefox compatibility: 14 passed.
- WebKit compatibility: 14 passed.
- Combined cross-browser: 42 passed.

These results distinguish live-environment observations from baseline targets.
Authentication redirects remained intermittent during one regression run.
The complete regression suite should not be described as fully stable until
the intermittent authentication/session issue is resolved.

The meter reading/threshold scenario remains a legitimate blocked/unsupported
skip. State-changing lifecycle workflows require separate explicit
authorization and are not complete E2E coverage.

## Browser projects

The configuration provides Chromium, Firefox and WebKit projects. Cross-browser
coverage is intentionally limited to tests tagged `@crossbrowser`; ordinary
scripts should use an explicit project. Playwright WebKit is compatibility
testing in WebKit, not testing the Safari application on macOS.

## Reports and safety

The default HTML report is written to `playwright-report/`. Failures collect
screenshots and traces. Do not commit reports, traces, storage-state files,
real customer data or secrets.

CMMS credentials must come from environment variables or approved CI secret
storage. Do not modify `.env`, enable `CMMS_E2E_AUTHORIZED`, or run
state-changing tests without explicit authorization.

Do not commit `.env`, authentication state, browser profiles, Playwright MCP
artifacts, reports, traces, screenshots containing confidential application
data or live application customer/employee data.
