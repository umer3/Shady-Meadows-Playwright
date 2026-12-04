# Shady Meadows UI Automation

Playwright end-to-end UI checks for the public Shady Meadows demo site: <https://automationintesting.online/>.

## Requirements

- Node.js 24
- npm

## Install

```powershell
npm ci
npx playwright install chromium
```

## Run tests

Run all tests:

```powershell
npm test
```

Run all tests with a visible browser:

```powershell
npm run test:headed
```

Run the smoke suite:

```powershell
npm run test:smoke
```

Run only the smoke suite with a visible browser:

```powershell
npm run test:smoke:headed
```

Run the regression suite:

```powershell
npm run test:regression
```

Open the most recently generated HTML report:

```powershell
npm run report
```

The tests run against the public demo URL by default. To use a different environment in PowerShell, set `BASE_URL` before running a command:

```powershell
$env:BASE_URL = 'https://your-test-environment.example/'
npm test
```

## Project layout

- `tests/smoke/` — fast checks of core navigation, room catalog, and key page availability.
- `tests/regression/` — form validation, date search, mobile navigation, and rejected login behavior.
- `docs/test-coverage.md` — index of automated coverage, test files, and commands to view results.
- `pages/` — page objects that keep selectors and common UI actions in one place.
- `config/testconfig.json` — default public demo URL. `BASE_URL` overrides it.
- `.github/workflows/playwright.yml` — smoke checks on pushes and pull requests, manual suite selection, and weekday regression runs.

## Reports and traces


Playwright writes the HTML report to `playwright-report/`. Failure traces are retained under `test-results/`; open a downloaded trace with:

```powershell
npx playwright show-trace path\to\trace.zip
```

These folders are ignored by Git. GitHub Actions uploads them as workflow artifacts.

## Known demo-site limitations

- The Amenities navigation target is missing on the hosted demo.
- Room reservation navigation currently returns an HTTP 500 response. Booking completion is therefore not part of the passing UI suite.
- Avoid submitting successful contact messages or reservations to the shared public demo because those actions create persistent demo data.

If the Playwright-downloaded Chromium browser is unavailable but Google Chrome is installed, you can use system Chrome for a headed run:

```powershell
$env:PLAYWRIGHT_CHANNEL = 'chrome'
npm run test:headed
Remove-Item Env:PLAYWRIGHT_CHANNEL
```

Without `PLAYWRIGHT_CHANNEL`, Playwright uses its bundled Chromium. GitHub Actions also uses bundled Chromium.

## API checks

API checks live under `tests/api/` and use Playwright's built-in `request` fixture. Coverage includes room list/detail responses, authentication rejection, booking validation, availability, room booking summaries, and a booking lifecycle (create, retrieve, update, delete, then verify deletion).

The lifecycle uses unique synthetic guest names and future dates. It checks availability first, omits email and phone so it does not trigger a contact-message side effect, and deletes the created booking in a `finally` cleanup. It is tagged `@api-write` rather than `@regression`, so the weekday regression schedule stays read-only; choosing the API or all suite runs it. The public demo can still fail or change while a run is in progress; use an isolated local/test instance for dependable write-test runs.

The HTML report lists each test case, its result, and failure details. GitHub Actions uploads the report and failure traces as the `playwright-report-and-traces` artifact.

The public demo's training login is used by default for the lifecycle test. Override it with environment variables when using another environment:

```powershell
$env:API_USERNAME = 'your-test-username'
$env:API_PASSWORD = 'your-test-password'
```

Run only API checks:

```powershell
npm run test:api
```

The room catalog test is also tagged `@smoke`. Other API cases are tagged `@regression`, so GitHub Actions can select them with the matching suite.

