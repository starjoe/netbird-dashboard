import { useLocalStorage } from "@hooks/useLocalStorage";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect,useMemo } from "react";
import { readStoredQuery } from "../readStoredQuery";

interface RDPQueryParams {
  peerId: string | null;
  ipVersion: string | null;
}

export function useRDPQueryParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [, setLocalQueryParams] = useLocalStorage("netbird-query-params", "");
  const peerId = searchParams.get("id");
  const ipVersion = searchParams.get("ip_version");
  const hasParams = !!(peerId);

  useEffect(() => {
    if (hasParams) return;
    const params = readStoredQuery("/peer/rdp");
    if (!params?.get("id")) return;
    const restored = new URLSearchParams();
    for (const key of ["id", "ip_version"]) {
      const value = params.get(key);
      if (value) restored.set(key, value);
    }
    router.replace(`/peer/rdp?${restored}`);
    setLocalQueryParams("");
  }, [hasParams, router, setLocalQueryParams]);

  return useMemo<RDPQueryParams>(() => hasParams
    ? { peerId, ipVersion }
    : { peerId: null, ipVersion: null },
    [hasParams, peerId, ipVersion],
  );
}
