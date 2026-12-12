import { useState } from "react";

// An editable draft follows new source values, preserving local edits between changes.
export function useSyncedState<T>(source: T) {
  const [previous, setPrevious] = useState(source);
  const [value, setValue] = useState(source);
  if (!Object.is(source, previous)) {
    setPrevious(source);
    setValue(source);
  }
  return [value, setValue] as const;
}
