"use client";

import FullScreenLoading from "@components/ui/FullScreenLoading";
import { useLocalStorage } from "@hooks/useLocalStorage";
import { useRedirect } from "@hooks/useRedirect";
import { useEffect, useState } from "react";
import { useHydrated } from "@/hooks/useHydrated";

type Props = {
  url: string;
  queryParams?: string;
};

export default function Home() {
  const mounted = useHydrated();
  const [tempQueryParams, setTempQueryParams] = useLocalStorage<{
    path: string;
    params: string;
  } | null>("netbird-query-params", null);
  const [queryParams] = useState(() =>
    typeof window !== "undefined" && tempQueryParams?.path === window.location.pathname
      ? tempQueryParams.params
      : "",
  );
  useEffect(() => {
    setTempQueryParams(null);
  }, [setTempQueryParams]);

  return mounted ? (
    <Redirect
      url={window?.location?.pathname || "/"}
      queryParams={queryParams}
    />
  ) : (
    <FullScreenLoading />
  );
}

const Redirect = ({ url, queryParams }: Props) => {
  const params = queryParams && `?${queryParams}`;
  useRedirect(url == "/" ? `/peers${params}` : `${url}${params}`, true);
  return <FullScreenLoading />;
};
