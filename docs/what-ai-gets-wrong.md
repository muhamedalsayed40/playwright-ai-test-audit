# What AI gets wrong in test automation

AI tools write tests quickly, and the tests look professional. The usual problem is not code that
fails. It is a test that is green and would stay green if the feature broke.

So the question in review is not "does it pass?" but **"would it fail if the shop were broken?"**
This project answers that by running it.

## Four mistakes, demonstrated

[`tests/ai-review`](../tests/ai-review/ai-mistakes.spec.ts) holds four typical AI-style drafts next to
their reviewed versions. These drafts were written to show the pattern in its simplest form. Each pair
runs against the working shop and against a shop with a planted bug:

|                | Working shop | Broken shop           |
| -------------- | ------------ | --------------------- |
| AI-style draft | passes       | **passes, misses it** |
| Reviewed test  | passes       | **fails, catches it** |

| Case                | What the draft does                                  | Planted bug                         | What the review changes                            |
| ------------------- | ---------------------------------------------------- | ----------------------------------- | -------------------------------------------------- |
| AI-01 Login         | Checks the error message only `if` it is visible     | Any password is accepted            | Always expects the message                         |
| AI-02 Add to basket | `expect(locator).toBeTruthy()`, true for any locator | The server fails to add the product | Waits for the message with `toBeVisible()`         |
| AI-03 Basket total  | Calculates the expected total from the page's price  | The basket charges ten times more   | Takes the expected price from the catalogue        |
| AI-04 Checkout      | Trusts "Thank you for your purchase!"                | The order is never stored           | Also looks for the order in the customer's history |

```bash
npm run test:ai-review
```

## Real mistakes from this repository

The first version of this suite was written with an AI coding agent. It compiled, and most of it passed.
These parts were wrong:

| The AI assumed                                                 | What the shop does                             | What happened to the test                                                                         |
| -------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The basket button is hidden for visitors who are not signed in | It is always visible                           | Checks the account menu, which does change                                                        |
| Every search asks the server                                   | The browser filters a list it already has      | Deleted. The scenario it described cannot happen                                                  |
| Order history without a session returns 401                    | It returns 500                                 | Expectation kept, defect reported as [BUG-008](bugs/BUG-008.md)                                   |
| The login page has no critical accessibility violations        | The search field has no label                  | Expectation kept, defect reported as [BUG-009](bugs/BUG-009.md)                                   |
| The basket total always has two decimals                       | It prints 39.8, see [BUG-006](bugs/BUG-006.md) | Fixed. The AI had already reported this bug and still forgot it in the next test                  |
| The planted bug in AI-03 is finished when the test ends        | A late request can still be in progress        | Fixed. It passed one full run and was flaky in the next, and `failOnFlakyTests` stopped the build |

The third and fourth rows matter most. When a generated test fails, the quick fix is to change the
expected value to whatever the application returned. That turns a defect into a requirement. Someone has
to decide which side is wrong, and the AI cannot know that from the code alone.

## Review checklist for AI-written tests

1. **Break the feature.** Does the test fail, and on the right assertion?
2. **Where does the expected value come from?** It must not come from the thing being tested.
3. **Can the test finish without asserting anything?** Look for `if`, `try` and `catch`, and a missing
   `await`.
4. **Is the success message the only evidence?** Check the stored result too.
5. **Was an assertion loosened to make it pass?** Compare it with the requirement and not with the
   application.
6. **Does it repeat a lower-level test?** Generated suites grow quickly, and each copy costs maintenance.

The linter and compiler handle part of this list: a missing `await`, a fixed wait or a focused test fails
the build. The rest needs a tester.
