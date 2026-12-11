import Badge from "@components/Badge";
import { IconRepeat } from "@tabler/icons-react";
import { Repeat1 } from "lucide-react";
import { useLocale } from "@/i18n/locale";

type Props = {
  reusable: boolean;
};
export default function SetupKeyTypeCell({ reusable }: Readonly<Props>) {
  const { t } = useLocale();

  return (
    <div className={"flex"}>
      <Badge className={"text-xs"} variant={"gray"}>
        {reusable ? (
          <>
            <IconRepeat size={14} className={"text-green-400"} />{" "}
            {t("Reusable")}
          </>
        ) : (
          <>
            <Repeat1 size={14} /> {t("One-off")}
          </>
        )}
      </Badge>
    </div>
  );
}
