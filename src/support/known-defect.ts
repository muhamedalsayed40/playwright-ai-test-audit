import { test } from '@playwright/test';

export type BugId = `BUG-${string}`;

/**
 * Checks behaviour that is known to be broken, against what it should be.
 *
 * Playwright's `test.fail()` accepts any failure, so a broken login would look like the known
 * defect. This accepts only a failed assertion inside `assertCorrectBehaviour`:
 *  - the assertion fails: the defect is still there, and the report links to it
 *  - the assertion passes: the defect is fixed, and the test fails until this marker is removed
 *  - anything else throws: a real problem, reported as usual
 */
export async function expectKnownDefect(
  bugId: BugId,
  assertCorrectBehaviour: () => void | Promise<void>,
): Promise<void> {
  test.info().annotations.push({ type: 'known defect', description: `docs/bugs/${bugId}.md` });
  try {
    await assertCorrectBehaviour();
  } catch (error) {
    if (isAssertionError(error)) return;
    throw error;
  }
  throw new Error(
    `${bugId} no longer reproduces. Replace expectKnownDefect with a normal assertion and close the bug.`,
  );
}

export const isAssertionError = (error: unknown): boolean =>
  error instanceof Error && 'matcherResult' in error;
