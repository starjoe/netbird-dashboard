import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useSearch } from "./useSearch";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("debounces typing and filters the newest collection after a refresh", () => {
  vi.useFakeTimers();
  const { result, rerender } = renderHook(
    (items: string[]) =>
      useSearch(items, (item, query) => item.includes(query), {
        filter: true,
        debounce: 150,
      }),
    { initialProps: ["alpha", "beta"] },
  );

  act(() => result.current[2]("a"));
  act(() => vi.advanceTimersByTime(100));
  act(() => result.current[2]("al"));
  rerender(["all", "beta"]);
  act(() => vi.advanceTimersByTime(100));
  expect(result.current[4]).toBe(true);
  act(() => vi.advanceTimersByTime(50));
  expect(result.current[0]).toEqual(["all"]);
  expect(result.current[4]).toBe(false);

  rerender(["beta"]);
  expect(result.current[0]).toEqual([]);
});
