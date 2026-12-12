import InlineLink from "@components/InlineLink";
import SquareIcon from "@components/SquareIcon";
import AddPeerDropdown from "@components/ui/AddPeerDropdown";
import GetStartedTest from "@components/ui/GetStartedTest";
import { ExternalLinkIcon } from "lucide-react";
import * as React from "react";
import PeerIcon from "@/assets/icons/PeerIcon";
import { useLocale } from "@/i18n/locale";

type Props = {
  showBackground?: boolean;
};

export const NoPeersGettingStarted = ({
  showBackground = true,
}: Readonly<Props>) => {
  const { t } = useLocale();
  return (
    <GetStartedTest
      showBackground={showBackground}
      icon={
        <SquareIcon
          icon={<PeerIcon className={"fill-nb-gray-200"} size={20} />}
          color={"gray"}
          size={"large"}
        />
      }
      title={t("Get Started with NetStar")}
      description={
        t("It looks like you don't have any connected machines.") +
        "\n" +
        t("Get started by adding one to your network.")
      }
      button={<AddPeerDropdown />}
      learnMore={
        <>
          {t("Learn more in our")}{" "}
          <InlineLink
            href={"https://docs.netbird.io/how-to/getting-started"}
            target={"_blank"}
          >
            {t("Getting Started Guide")}
            <ExternalLinkIcon size={12} />
          </InlineLink>
        </>
      }
    />
  );
};
