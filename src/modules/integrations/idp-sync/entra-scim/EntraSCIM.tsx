import * as React from "react";
import integrationImage from "@/assets/integrations/entra-id.png";
import { useLocale } from "@/i18n/locale";
import { IdentityProvider } from "@/interfaces/IdentityProvider";
import { GenericSCIM } from "@/modules/integrations/idp-sync/generic-scim/GenericSCIM";

export const EntraSCIM = () => {
  const { t } = useLocale();

  return (
    <GenericSCIM
      provider={IdentityProvider.ENTRA}
      name={"Entra ID (SCIM)"}
      description={t(
        "Synchronize users and groups from Microsoft Entra ID via the SCIM protocol.",
      )}
      url={{
        title: "microsoft.com",
        href: "https://learn.microsoft.com/en-us/entra/architecture/sync-scim",
      }}
      image={integrationImage}
    />
  );
};
