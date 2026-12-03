export type AssertionResult = {
  passed: boolean;
  type: string;
  actual?: unknown;
  expected?: unknown;
  message?: string;
  evidenceRefs: string[];
};

export function assertEqual<T>(
  type: string,
  actual: T,
  expected: T,
  evidenceRefs: string[] = [],
): AssertionResult {
  const passed = Object.is(actual, expected);
  return {
    passed,
    type,
    actual,
    expected,
    message: passed ? undefined : `${String(actual)} != ${String(expected)}`,
    evidenceRefs,
  };
}

export function assertPerformance(
  type: string,
  actual: number,
  threshold: number,
  evidenceRefs: string[] = [],
): AssertionResult {
  return {
    passed: actual <= threshold,
    type,
    actual,
    expected: threshold,
    evidenceRefs,
  };
}
