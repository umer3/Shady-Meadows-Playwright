# Shady Meadows UI and API Test Automation

[![Playwright Tests](https://github.com/umer3/Shady-Meadows-Playwright/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/umer3/Shady-Meadows-Playwright/actions/workflows/playwright.yml)

A JavaScript test automation portfolio project using Playwright Test to check the public [Shady Meadows B&B demo](https://automationintesting.online/). It contains browser-based UI tests and direct API tests, organized into smoke and regression suites.

> This project tests a public training site. Its data and availability are shared and can change between runs.

## What is covered

- **UI smoke:** home page, navigation, room catalog, booking search section, and key page content.
- **UI regression:** availability search, contact form validation, mobile navigation, and invalid admin login.
- **API smoke and regression:** room catalog and details, authentication behavior, booking validation, availability, and booking summaries.
- **API write lifecycle:** create, retrieve, update, and delete a sample booking, with cleanup.

See the [automated test coverage map](docs/test-coverage.md) for each case and its test file.

## Requirements

- Node.js 24
- npm

## Install

From the project folder, run:

```powershell
npm ci
npx playwright install chromium
```

## Run tests

| Command | What it runs |
|---|---|
| `npm test` | All UI and API tests |
| `npm run test:smoke` | Smoke tests, including the room catalog API check |
| `npm run test:regression` | UI and read-only API regression tests |
| `npm run test:api` | API tests, including the API write lifecycle test |
| `npm run test:headed` | All tests with a visible browser |
| `npm run test:smoke:headed` | Smoke tests with a visible browser |
| `npm run report` | Opens the HTML report from the latest local test run |

To run one test file in a visible Chromium browser:

```powershell
npx playwright test tests/smoke/site-navigation.spec.js --project=chromium --headed
```

## Configuration

The default site URL is stored in `config/testconfig.json`. Override it in PowerShell when testing another environment:

```powershell
$env:BASE_URL = 'https://your-test-environment.example/'
npm test
```

The API lifecycle test uses the public demo's training credentials by default. For another environment, provide `API_USERNAME` and `API_PASSWORD` as environment variables. Do not commit real credentials or a local `.env` file. The `.env.example` file documents the public URL setting without containing secrets.

## GitHub Actions

The workflow is in `.github/workflows/playwright.yml`:

- Pushes and pull requests targeting `main` run smoke tests.
- A weekday schedule runs regression tests.
- **Actions → Shady Meadows Playwright → Run workflow** lets you select smoke, regression, API, or all tests.
- Each run uploads the Playwright HTML report and test results as an artifact.

The workflow uses Ubuntu 24.04, Node.js 24, and Chromium. The API write lifecycle is not included in the smoke or scheduled regression suites; selecting API or all runs it against the shared demo and attempts to clean up its sample booking.

## Reports and traces

After a local run, `playwright-report/` contains the HTML report. Open it with:

```powershell
npm run report
```

Failure traces are retained in `test-results/`. Open a trace ZIP with:

```powershell
npx playwright show-trace path\to\trace.zip
```

Git ignores these generated folders, and GitHub Actions uploads them as workflow artifacts.

## Known limitations

- During testing, the hosted demo's reservation page returned HTTP 500, so the UI suite does not claim to complete a booking through the browser.
- Room availability on the public demo can change as other users make bookings. The smoke test checks the room catalog without depending on current availability.
- The API lifecycle test writes a sample booking to the shared demo and attempts cleanup. An isolated test environment would be more reliable for write tests.

