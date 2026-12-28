import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { coalesce } from "../src/util/coalesce";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("runs with the latest arguments, even if calls keep coming", () => {
  const func = vi.fn();
  const run = coalesce(func, 50);
  for (let i = 0; i < 10; i++) {
    run(i);
    vi.advanceTimersByTime(20);
  }
  expect(func.mock.calls.length).toBeGreaterThanOrEqual(3);
  vi.runAllTimers();
  expect(func).toHaveBeenLastCalledWith(9);
});
