// SecureProvider stores the path together with the query. Older versions
// stored a bare query or its JSON string representation.
export function readStoredQuery(path: string): URLSearchParams | null {
  try {
    const raw = window.localStorage.getItem("netbird-query-params");
    if (!raw) return null;
    const value = raw.startsWith('"') || raw.startsWith("{") ? JSON.parse(raw) : raw;
    if (typeof value === "string") return new URLSearchParams(value);
    if (value?.path === path && typeof value.params === "string") {
      return new URLSearchParams(value.params);
    }
  } catch {
    // Storage may be blocked or malformed after an interrupted redirect.
  }
  return null;
}
