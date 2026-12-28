/**
 * Run the function at most once every `wait` milliseconds, with the arguments of
 * the latest call. Unlike debounce, a steady stream of calls can't postpone it.
 */
export function coalesce<T extends unknown[]>(
  func: (...args: T) => void,
  wait: number
): (...args: T) => void {
  let latest: T;
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: T) => {
    latest = args;
    if (timeout !== null) return;
    timeout = setTimeout(() => {
      timeout = null;
      func(...latest);
    }, wait);
  };
}
