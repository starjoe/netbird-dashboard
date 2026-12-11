import FullTooltip from "@components/FullTooltip";
import { IconMathEqualGreater } from "@tabler/icons-react";
import * as React from "react";
import { useLocale } from "@/i18n/locale";

type Props = {
  version?: string;
  children?: React.ReactNode;
};
export const NetBirdVersionTooltip = ({ version, children }: Props) => {
  const { t } = useLocale();

  return version ? (
    <FullTooltip
      className={"w-full"}
      interactive={false}
      content={
        <div
          className={
            "text-nb-gray-300 dark:text-neutral-300 flex items-center text-sm gap-1"
          }
        >
          <span className={""}>{t("Min. Client Version")}</span>

          <span
            className={"text-netbird font-semibold flex items-center gap-1"}
          >
            <IconMathEqualGreater size={14} />
            {version}
          </span>
        </div>
      }
    >
      {children}
    </FullTooltip>
  ) : (
    children
  );
};
