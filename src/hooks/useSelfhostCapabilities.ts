import useFetchApi from "@utils/api";
import { isNetBirdCloud } from "@utils/netbird";

export type SelfhostCapabilities = {
  traffic_events: boolean;
  peer_approval: boolean;
  webhook_configured?: boolean;
  webhook_enabled?: boolean;
};

export const useSelfhostCapabilities = (enabled = true) =>
  useFetchApi<SelfhostCapabilities>(
    "/selfhost/capabilities",
    true,
    true,
    enabled && !isNetBirdCloud(),
    { shouldRetryOnError: false },
  );
