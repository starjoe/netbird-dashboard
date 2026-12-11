import Badge from "@components/Badge";
import { NetworkIcon, WorkflowIcon } from "lucide-react";
import * as React from "react";
import { useLocale } from "@/i18n/locale";

type Props = {
  single: boolean;
};
export default function ResourceTypeCell({ single }: Props) {
  const { t } = useLocale();

  return (
    <div className={"inline-flex"}>
      {single ? (
        <Badge variant={"gray"} className={"min-w-[130px]"}>
          <WorkflowIcon size={14} /> {t("Single IP")}
        </Badge>
      ) : (
        <Badge variant={"gray"} className={"min-w-[130px]"}>
          <NetworkIcon size={14} /> {t("IP Range")}
        </Badge>
      )}
    </div>
  );
}
