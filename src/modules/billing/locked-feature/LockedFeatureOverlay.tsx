import * as React from "react";
import {
  PlanFeatures,
  useFeatureLockReason,
} from "@/cloud/cloud-hooks/useIsFeatureLocked";

type Props = {
  children: React.ReactNode;
  opacity?: number;
  feature: keyof typeof PlanFeatures;
};

export const LockedFeatureOverlay = ({
  children,
  opacity = 50,
  feature,
}: Props) => {
  const lockReason = useFeatureLockReason(feature);
  if (!lockReason) return <>{children}</>;
  if (lockReason === "server") return null;

  const preventKeyboardEvents = (e: React.KeyboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      className={"pointer-events-none select-none"}
      style={{
        opacity: opacity / 100,
      }}
      tabIndex={-1}
      onKeyUp={preventKeyboardEvents}
      onKeyDown={preventKeyboardEvents}
    >
      {children}
    </div>
  );
};
