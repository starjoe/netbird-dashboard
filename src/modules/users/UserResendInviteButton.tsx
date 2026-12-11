import Button from "@components/Button";
import { notify } from "@components/Notification";
import { useApiCall } from "@utils/api";
import { cn } from "@utils/helpers";
import { Loader2, MailIcon } from "lucide-react";
import * as React from "react";
import { useState } from "react";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { User } from "@/interfaces/User";
import { useLocale } from "@/i18n/locale";

type Props = {
  user: User;
};
export const UserResendInviteButton = ({ user }: Props) => {
  const { t } = useLocale();

  const userRequest = useApiCall<User>("/users", true);
  const [isLoading, setIsLoading] = useState(false);
  const { permission } = usePermissions();

  const inviteUser = async () => {
    setIsLoading(true);
    notify({
      title: t("Resend Invite"),
      description: t("The invitation is being sent to {value}", {
        value: user.email ?? user.name,
      }),
      promise: userRequest
        .post("", `/${user.id}/invite`)
        .finally(() => setIsLoading(false)),
      loadingMessage: t("Sending invitation..."),
    });
  };

  return (
    user.status == "invited" && (
      <Button
        disabled={!permission.users.create}
        variant={"secondary"}
        size={"xs"}
        onClick={inviteUser}
        className={cn("!px-3", isLoading && "animate-pulse")}
      >
        {isLoading ? (
          <Loader2 size={14} className={"animate-spin block"} />
        ) : (
          <MailIcon size={13} />
        )}
        {t(isLoading ? "Sending..." : "Resend")}
      </Button>
    )
  );
};
