import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useFeatureLockReason, useIsFeatureLocked } from "./useIsFeatureLocked";

const backend = vi.hoisted(() => ({
  cloud: false,
  licensed: false,
  trafficEvents: false,
  peerApproval: false,
}));

vi.mock("@utils/netbird", () => ({
  isNetBirdCloud: () => backend.cloud,
  testEditionOverride: () => (backend.cloud ? "cloud" : "oss"),
}));
vi.mock("@/contexts/BillingProvider", () => ({
  useBilling: () => ({ subscription: { features: [] }, isLoading: false }),
}));
vi.mock("@/cloud/cloud-hooks/useTrial", () => ({
  useTrial: () => ({ isTrial: false, currentPlan: { name: "Free" } }),
}));
vi.mock("@/hooks/useIsLicensed", () => ({
  useIsLicensed: () => ({ isLicensed: backend.licensed }),
}));
vi.mock("@/hooks/useSelfhostCapabilities", () => ({
  useSelfhostCapabilities: () => ({
    data: {
      traffic_events: backend.trafficEvents,
      peer_approval: backend.peerApproval,
    },
  }),
}));

describe("Server-controlled Dashboard features", () => {
  beforeEach(() => {
    backend.cloud = false;
    backend.licensed = false;
    backend.trafficEvents = false;
    backend.peerApproval = false;
  });

  it.each(["TRAFFIC_EVENTS", "EVENT_STREAMING", "DEVICE_APPROVALS"] as const)(
    "requires a compatible server for %s on the Community Edition",
    (feature) => {
      expect(
        renderHook(() => useFeatureLockReason(feature)).result.current,
      ).toBe("server");
    },
  );

  it("honors traffic and approval capabilities independently", () => {
    backend.peerApproval = true;
    expect(
      renderHook(() => useIsFeatureLocked("DEVICE_APPROVALS")).result.current,
    ).toBe(false);
    expect(
      renderHook(() => useFeatureLockReason("EVENT_STREAMING")).result.current,
    ).toBe("server");

    backend.trafficEvents = true;
    expect(
      renderHook(() => useIsFeatureLocked("EVENT_STREAMING")).result.current,
    ).toBe(false);
  });

  it("uses the license for Enterprise and the subscription for Cloud", () => {
    backend.licensed = true;
    expect(
      renderHook(() => useIsFeatureLocked("TRAFFIC_EVENTS")).result.current,
    ).toBe(false);

    backend.cloud = true;
    expect(
      renderHook(() => useFeatureLockReason("TRAFFIC_EVENTS")).result.current,
    ).toBe("plan");
  });
});
