import FullTooltip from "@components/FullTooltip";
import { TriangleAlertIcon } from "lucide-react";
import * as React from "react";
import { useLocale } from "@/i18n/locale";

type Props = {
  size?: number;
};
export const NetworkRoutesDeprecationInfo = ({ size = 14 }: Props) => {
  const { t } = useLocale();

  return (
    <FullTooltip
      content={
        <div className={"text-xs max-w-[230px]"}>
          {t("Network Routes will be deprecated and replaced with Networks.")}
        </div>
      }
    >
      <TriangleAlertIcon
        size={size}
        className={"text-amber-500 ml-2.5 hover:text-amber-400 cursor-help"}
      />
    </FullTooltip>
  );
};
