import CopyToClipboardText from "@components/CopyToClipboardText";
import React from "react";
import { useLocale } from "@/i18n/locale";
import { NetworkResource } from "@/interfaces/Network";

type Props = {
  resource: NetworkResource;
};
export default function ResourceAddressCell({ resource }: Readonly<Props>) {
  const { t } = useLocale();

  return (
    <CopyToClipboardText
      message={t("{value} has been copied to your clipboard", {
        value: resource.address,
      })}
    >
      <div
        className={
          "font-mono dark:text-nb-gray-300 pt-1 flex gap-2 items-center text-[.82rem]"
        }
      >
        {resource.address}
      </div>
    </CopyToClipboardText>
  );
}
