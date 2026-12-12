import FancyToggleSwitch from "@components/FancyToggleSwitch";
import InlineLink from "@components/InlineLink";
import { notify } from "@components/Notification";
import Paragraph from "@components/Paragraph";
import * as Tabs from "@radix-ui/react-tabs";
import { useApiCall } from "@utils/api";
import { ChartNoAxesCombined, ExternalLinkIcon } from "lucide-react";
import React, { useState } from "react";
import { useSWRConfig } from "swr";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { useLocale } from "@/i18n/locale";
import { Account } from "@/interfaces/Account";

type Props = {
  account: Account;
};

export default function MetricsTab({ account }: Readonly<Props>) {
  const { t } = useLocale();

  const { permission } = usePermissions();
  const { mutate } = useSWRConfig();
  const saveRequest = useApiCall<Account>("/accounts/" + account.id, true);

  const [metricsPushEnabled, setMetricsPushEnabled] = useState(
    account.settings?.metrics_push_enabled ?? false,
  );

  const toggleMetricsPush = async (toggle: boolean) => {
    notify({
      title: t("Metrics"),
      description: t("Metrics push successfully {value}.", {
        value: toggle ? "enabled" : "disabled",
      }),
      promise: saveRequest
        .put({
          id: account.id,
          settings: {
            ...account.settings,
            metrics_push_enabled: toggle,
          },
        })
        .then(() => {
          setMetricsPushEnabled(toggle);
          mutate("/accounts");
        }),
      loadingMessage: t("Updating metrics setting..."),
    });
  };

  return (
    <Tabs.Content value={"metrics"}>
      <div className={"p-default py-6 max-w-2xl"}>
        <div>
          <h1 className={"mt-0"}>{t("Metrics")}</h1>
          <Paragraph className={"block"}>
            {t("Share client performance metrics to help us improve NetBird.")}{" "}
            <InlineLink
              href={"https://docs.netbird.io/manage/client-metrics"}
              target={"_blank"}
            >
              {t("Learn more")}
              <ExternalLinkIcon size={12} />
            </InlineLink>
          </Paragraph>
        </div>

        <FancyToggleSwitch
          className={"mt-6"}
          value={metricsPushEnabled}
          onChange={toggleMetricsPush}
          label={
            <>
              <ChartNoAxesCombined size={15} />
              {t("Share performance metrics")}
            </>
          }
          helpText={t(
            "When enabled, clients will periodically send performance data to help us identify and fix issues.",
          )}
          disabled={!permission.settings.update}
        />
      </div>
    </Tabs.Content>
  );
}
