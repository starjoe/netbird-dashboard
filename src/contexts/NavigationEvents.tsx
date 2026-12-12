import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent } from "react";
import { useAnalytics } from "@/contexts/AnalyticsProvider";

export const NavigationEvents = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const analytics = useAnalytics();

  const recordPage = useEffectEvent(() => analytics.trackPageView());
  useEffect(() => {
    if (analytics?.initialized) recordPage();
  }, [pathname, searchParams, analytics?.initialized]);

  return null;
};
