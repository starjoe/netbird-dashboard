import { isNetBirdCloud, testEditionOverride } from "@utils/netbird";
import { useTrial } from "@/cloud/cloud-hooks/useTrial";
import { useBilling } from "@/contexts/BillingProvider";
import { useIsLicensed } from "@/hooks/useIsLicensed";
import { useSelfhostCapabilities } from "@/hooks/useSelfhostCapabilities";
import { PlanTier } from "@/interfaces/Subscription";

export enum PlanFeatures {
  IDP_SYNC = "IDP_SYNC",
  DEVICE_APPROVALS = "DEVICE_APPROVALS",
  EDR = "EDR",
  POSTURE_CHECKS = "POSTURE_CHECKS",
  EVENT_STREAMING = "EVENT_STREAMING",
  MSP = "MSP",
  TRAFFIC_EVENTS = "TRAFFIC_EVENTS",
}

/**
 * Used to show "Available on Business" etc. labels when a specific feature is locked
 */

export const PlanFeatureAvailability = {
  [PlanFeatures.IDP_SYNC]: PlanTier.TEAM,
  [PlanFeatures.MSP]: PlanTier.TEAM,
  [PlanFeatures.EDR]: PlanTier.BUSINESS,
  [PlanFeatures.DEVICE_APPROVALS]: PlanTier.BUSINESS,
  [PlanFeatures.POSTURE_CHECKS]: PlanTier.BUSINESS,
  [PlanFeatures.EVENT_STREAMING]: PlanTier.BUSINESS,
  [PlanFeatures.TRAFFIC_EVENTS]: PlanTier.BUSINESS,
};

/**
 * Features served by the open-source management server. They stay unlocked on
 * every self-hosted deployment regardless of license.
 */
const OPEN_SOURCE_FEATURES: Array<keyof typeof PlanFeatures> = [
  "POSTURE_CHECKS",
];

const SELFHOST_CAPABILITIES: Partial<
  Record<keyof typeof PlanFeatures, "traffic_events" | "peer_approval">
> = {
  DEVICE_APPROVALS: "peer_approval",
  EVENT_STREAMING: "traffic_events",
  TRAFFIC_EVENTS: "traffic_events",
};

/**
 * Hook to check if a feature is locked based on the current plan.
 * On NetBird Cloud the lock follows the subscription plan, for trial users it
 * always returns false. On self-hosted deployments features included in the
 * open-source management server are always unlocked, the rest follow the
 * license (NETBIRD_LICENSED or the licensed management server probe).
 */

export const useFeatureLockReason = (
  feature: keyof typeof PlanFeatures,
): "server" | "plan" | null => {
  const { subscription, isLoading } = useBilling();
  const { isTrial, currentPlan } = useTrial();
  const { isLicensed } = useIsLicensed();
  const capability = SELFHOST_CAPABILITIES[feature];
  const { data: selfhost } = useSelfhostCapabilities(capability !== undefined);

  if (process.env.APP_ENV === "test" && !testEditionOverride()) return null;

  if (!isNetBirdCloud()) {
    if (capability && selfhost?.[capability] === true) return null;
    if (isLicensed || OPEN_SOURCE_FEATURES.includes(feature)) return null;
    return capability ? "server" : "plan";
  }
  if (isTrial) return null;

  // Lock all features for free users
  if (!currentPlan || currentPlan.name.toLowerCase().includes("free")) {
    return "plan";
  }

  // Lock while billing is loading
  if (isLoading) return "plan";

  // Lock features based on what is available in subscription.features
  return subscription?.features?.includes(PlanFeatures[feature]) ? null : "plan";
};

export const useIsFeatureLocked = (feature: keyof typeof PlanFeatures) =>
  useFeatureLockReason(feature) !== null;
