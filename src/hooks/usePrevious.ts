import { useState } from "react";

// Keep the previous distinct value, including when the value is a function.
export default function usePrevious<T>(value: T): T | undefined {
  const [history, setHistory] = useState<{ current: T; previous?: T }>({ current: value });
  if (!Object.is(history.current, value)) {
    setHistory({ current: value, previous: history.current });
    return history.current;
  }
  return history.previous;
}
