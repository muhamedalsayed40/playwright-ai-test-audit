# Playwright AI Test Audit

Test automation for a web shop with Playwright and TypeScript: API, UI in three browsers, and
accessibility. It also shows, with tests you can run, **what AI gets wrong when it writes tests**.

By **Muhamed Alsayed**, Senior QA Engineer ·
[freelancermap profile](https://www.freelancermap.de/profil/muhamed-alsayed)

📊 [Latest test report](https://muhamedalsayed40.github.io/playwright-ai-test-audit/) ·
🇩🇪 [Kurzfassung auf Deutsch](#kurzfassung-auf-deutsch)

## Start here

| If you want to see                    | Look at                                                                                               |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| How AI-written tests are reviewed     | [What AI gets wrong](docs/what-ai-gets-wrong.md) and [its tests](tests/ai-review/ai-mistakes.spec.ts) |
| How the scope was chosen              | [Test strategy](docs/test-strategy.md)                                                                |
| Defects the suite found               | [Bug reports](docs/bugs/README.md)                                                                    |
| A typical end-to-end test             | [checkout.spec.ts](tests/e2e/checkout.spec.ts)                                                        |
| How tests get their data and sessions | [fixtures/test.ts](src/fixtures/test.ts)                                                              |

## Run it

You need Node.js 22 and Docker.

```bash
npm ci
npx playwright install --with-deps
npm run shop:up
npm test
npm run report
```

| Command                  | Runs                                        |
| ------------------------ | ------------------------------------------- |
| `npm run test:smoke`     | The most important paths, API and Chromium  |
| `npm run test:api`       | API tests only                              |
| `npm run test:ui`        | UI and accessibility, in all three browsers |
| `npm run test:ai-review` | AI-style drafts against reviewed tests      |
| `npm run check`          | Types, lint and formatting                  |
| `npm run shop:down`      | Stops the shop                              |

The shop under test is [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/), an open-source
training application. It runs on your machine, so no test depends on a public website.

## Structure

```text
src/
  api/        Typed API client and response schemas
  data/       Factories for customers, addresses and cards
  fixtures/   A new customer and a signed-in browser for each test
  pages/      Page objects
  support/    Price arithmetic, known-defect handling
tests/
  setup/      Checks that the right shop version is running
  api/        Business rules, permissions, contracts
  e2e/        What needs a browser
  a11y/       WCAG checks with axe
  ai-review/  Drafted and reviewed tests against planted bugs
docs/         Strategy, AI review, bug reports
```

## Kurzfassung auf Deutsch

Testautomatisierung für einen Webshop mit Playwright und TypeScript: API-Tests, UI-Tests in drei Browsern
und Prüfungen der Barrierefreiheit. Der Shop läuft vollständig in Docker, und jeder Test legt seine eigenen
Daten an. GitHub Actions führt alle Tests bei jeder Änderung aus und erstellt einen gemeinsamen Bericht.

Ein Schwerpunkt ist die Frage, **was KI beim Schreiben von Tests falsch macht**. Vier typische KI-Entwürfe
laufen gegen einen absichtlich fehlerhaften Shop und bleiben trotzdem grün. Die überarbeiteten Tests finden
den Fehler. Dazu gehören eine [Teststrategie](docs/test-strategy.md) und
[Fehlerberichte](docs/bugs/README.md) (beide auf Englisch).
