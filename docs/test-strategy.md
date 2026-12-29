# Test strategy

## Goal

Tell the team within minutes whether a customer can still find, buy and pay for a product, and make sure
that a red build always means something.

## Scope by risk

| Risk                                           | Impact   | Covered by                                    |
| ---------------------------------------------- | -------- | --------------------------------------------- |
| Customers can't pay, or orders are lost        | Critical | API and one end-to-end test in every browser  |
| A customer sees or changes someone else's data | Critical | API, because the UI never offers the action   |
| Wrong prices or totals                         | High     | API for the calculation, UI for what is shown |
| Customers can't register or sign in            | High     | API for the rules, UI for the form            |
| Products can't be found                        | Medium   | API for the results, UI for the search        |
| The shop can't be used with assistive tools    | High     | axe on login and basket                       |

**Not covered:** performance, a full security test, visual comparison, and mobile layouts. The axe checks
find only part of all accessibility problems and don't replace a manual check.

## Choosing the level

Each rule is tested at the lowest level that can prove it. The purchase limit is an API test. The UI tests
cover only what needs a browser: forms, navigation, and what the customer sees. That is why there is
one checkout test through the UI and not ten.

## Design decisions

| Decision                                          | Reason                                                                                                                                                   |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The shop runs in Docker, pinned by digest         | Public demo sites change, go down and share data between visitors. Here, only a commit can change a result.                                              |
| Every test creates its own customer               | Tests run in parallel, in any order, and again on a used database. There is no cleanup to go wrong.                                                      |
| State is arranged through the API                 | A checkout test that fills the basket through the UI also fails when search breaks.                                                                      |
| API responses are checked against a schema        | A changed field is reported by name, where it changed.                                                                                                   |
| Page objects hold locators and actions only       | The assertions stay in the test, where the reader looks for them.                                                                                        |
| Locators use roles and names                      | They follow what the user perceives. The exceptions are commented, and most of them point to an accessibility defect.                                    |
| One retry in CI, and a flaky test fails the build | The retry records a trace. It does not turn the build green.                                                                                             |
| Known defects use `expectKnownDefect`             | The test states the correct behaviour, and the build stays green while the defect is open. When it is fixed, the test fails until the marker is removed. |

## Pipeline

1. **Static checks:** types, lint and formatting.
2. **Tests:** API, Chromium, Firefox, WebKit and the AI review run in parallel, each with its own shop.
3. **Report:** all results are merged into one HTML report.

A change can be merged when all of it is green. Tests tagged `@smoke` are the short run for a quick check
or a new environment.
