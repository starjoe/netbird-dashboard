import FancyToggleSwitch from "@components/FancyToggleSwitch";
import FeatureCard, { FeatureCardStatus } from "@components/FeatureCard";
import { notify } from "@components/Notification";
import useFetchApi, { useApiCall } from "@utils/api";
import { FileText } from "lucide-react";
import Image, { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import * as React from "react";
import datadogLogo from "@/assets/integrations/datadog.png";
import firehoseLogo from "@/assets/integrations/firehose.png";
import genericHttpLogo from "@/assets/integrations/generic-http.png";
import s3Logo from "@/assets/integrations/s3.svg";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { useIsLicensed } from "@/hooks/useIsLicensed";
import { useSelfhostCapabilities } from "@/hooks/useSelfhostCapabilities";
import { useLocale } from "@/i18n/locale";
import { EventStream } from "@/interfaces/EventStream";

type Platform = "datadog" | "s3" | "firehose" | "generic_http";
const platformImages: { [key in Platform]?: StaticImageData } = {
  datadog: datadogLogo,
  s3: s3Logo,
  firehose: firehoseLogo,
  generic_http: genericHttpLogo,
};

export const EventStreamingCard = () => {
  const { t } = useLocale();
  const { permission } = usePermissions();
  // Event Streaming is a licensed feature; the endpoint is not served on
  // open-source deployments, so skip the call there entirely.
  const { isLicensed } = useIsLicensed();
  const { data: local, mutate } = useSelfhostCapabilities();
  const api = useApiCall<{ enabled: boolean }>("/selfhost/traffic-stream");
  const [saving, setSaving] = React.useState(false);

  const { data: eventStreamIntegrations } = useFetchApi<EventStream[]>(
    "/integrations/event-streaming",
    false,
    false,
    !!permission?.event_streaming?.read && isLicensed,
  );
  const activeSettings = eventStreamIntegrations?.find(
    (integration) => integration.enabled,
  );

  const activityLogo = activeSettings?.platform
    ? platformImages[activeSettings.platform as keyof typeof platformImages]
    : datadogLogo;

  const enabled = activeSettings ? activeSettings.enabled : false;
  const router = useRouter();

  if (local?.traffic_events) {
    const toggle = (enabled: boolean) => {
      setSaving(true);
      notify({
        title: t("Event Streaming"),
        description: enabled
          ? t("Event delivery enabled.")
          : t("Event delivery paused."),
        loadingMessage: t("Saving streaming settings…"),
        promise: api
          .put({ enabled })
          .then(() => mutate())
          .finally(() => setSaving(false)),
      });
    };
    return (
      <div className="p-default pb-6 max-w-xl">
        <FancyToggleSwitch
          label={t("Event Streaming")}
          value={!!local.webhook_enabled}
          onChange={toggle}
          disabled={
            saving || !local.webhook_configured || !permission.settings.update
          }
          data-testid="selfhost-traffic-stream"
          helpText={t(
            local.webhook_configured
              ? "Forward audit and traffic records to the configured HTTPS webhook."
              : "Set an HTTPS webhook destination for this account on the management server.",
          )}
        />
      </div>
    );
  }

  return (
    <div className={"p-default pb-6"}>
      <FeatureCard
        onClick={() => router.push("/integrations?tab=event-streaming")}
        className={"max-w-[400px]"}
        icon={
          activeSettings?.enabled ? (
            <Image
              src={activityLogo as StaticImageData}
              alt={activeSettings.platform}
              className={"rounded-[4px]"}
            />
          ) : (
            <FileText size={16} />
          )
        }
        title={t("Event Streaming")}
        action={
          isLicensed ? (
            <FeatureCardStatus enabled={enabled} />
          ) : (
            <span className="text-xs font-medium text-nb-gray-500">
              {t("Unavailable")}
            </span>
          )
        }
        description={t(
          isLicensed
            ? "Stream your activity events to third-party services."
            : "Requires a compatible management server.",
        )}
      />
    </div>
  );
};
