import { useLocalStorage } from "@hooks/useLocalStorage";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect,useMemo } from "react";
import { readStoredQuery } from "../readStoredQuery";

interface SSHQueryParams {
  peerId: string | null;
  username: string | null;
  port: string | null;
  ipVersion: string | null;
}

export function useSSHQueryParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [, setLocalQueryParams] = useLocalStorage("netbird-query-params", "");
  const peerId = searchParams.get("id");
  const username = searchParams.get("user");
  const port = searchParams.get("port");
  const ipVersion = searchParams.get("ip_version");
  const hasParams = !!(peerId && username && port);

  useEffect(() => {
    if (hasParams) return;
    const params = readStoredQuery("/peer/ssh");
    if (!params?.get("id") || !params.get("user") || !params.get("port")) return;
    const restored = new URLSearchParams();
    for (const key of ["id", "user", "port", "ip_version"]) {
      const value = params.get(key);
      if (value) restored.set(key, value);
    }
    router.replace(`/peer/ssh?${restored}`);
    setLocalQueryParams("");
  }, [hasParams, router, setLocalQueryParams]);

  return useMemo<SSHQueryParams>(() => hasParams
    ? { peerId, username, port, ipVersion }
    : { peerId: null, username: null, port: null, ipVersion: null },
    [hasParams, peerId, username, port, ipVersion],
  );
}
