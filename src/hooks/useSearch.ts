import { ChangeEvent, useCallback, useMemo, useState } from "react";
import { useDebounce } from "./useDebounce";

export type Predicate<T> = (item: T, query: string) => boolean;

export interface Options {
  initialQuery?: string;
  filter?: boolean;
  debounce?: number;
}

function filterCollection<T>(
  collection: T[],
  predicate: Predicate<T>,
  query: string,
  filter: boolean,
): T[] {
  if (query) {
    return collection.filter((item) => predicate(item, query));
  } else {
    return filter ? collection : [];
  }
}

export function useSearch<T>(
  collection: T[],
  predicate: Predicate<T>,
  { debounce, filter = false, initialQuery = "" }: Options = {},
): [
  T[],
  string,
  (event: ChangeEvent<HTMLInputElement> | string) => void,
  (query: string) => void,
  boolean,
] {
  const [query, setQuery] = useState(initialQuery);
  const delayedQuery = useDebounce(query, debounce ?? 0);
  const searchQuery = debounce ? delayedQuery : query;
  const filteredCollection = useMemo(
    () => filterCollection(collection, predicate, searchQuery, filter),
    [collection, predicate, searchQuery, filter],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement> | string) => {
      setQuery(typeof event === "string" ? event : event.target.value);
    },
    [setQuery],
  );

  return [filteredCollection, query, handleChange, setQuery, query !== searchQuery];
}
