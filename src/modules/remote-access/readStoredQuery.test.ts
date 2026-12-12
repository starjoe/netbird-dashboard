import { afterEach, expect, it, vi } from "vitest";
import { readStoredQuery } from "./readStoredQuery";

const key = "netbird-query-params";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.removeItem(key);
});

it("only restores a saved redirect for the matching viewer", () => {
  localStorage.setItem(
    key,
    JSON.stringify({ path: "/peer/ssh", params: "id=abc&user=one%2Btwo" }),
  );
  expect(readStoredQuery("/peer/rdp")).toBeNull();
  expect(readStoredQuery("/peer/ssh")?.get("user")).toBe("one+two");
});

it.each(["id=abc", '"id=abc"'])("supports legacy query format %s", (raw) => {
  localStorage.setItem(key, raw);
  expect(readStoredQuery("/peer/rdp")?.get("id")).toBe("abc");
});

it("handles a damaged redirect and inaccessible browser storage", () => {
  localStorage.setItem(key, '{"path":');
  expect(readStoredQuery("/peer/ssh")).toBeNull();
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("Storage disabled");
  });
  expect(readStoredQuery("/peer/ssh")).toBeNull();
});
