export function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// Throws instead of exiting, so callers can decide whether to continue.
export function invariant(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
