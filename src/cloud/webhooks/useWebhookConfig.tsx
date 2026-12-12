import { validator } from "@utils/helpers";
import { useMemo, useReducer, useState } from "react";
import { AuthType } from "@/cloud/webhooks/WebhookAuthenticationSettings";
import {
  ConfigHeader,
  httpHeadersReducer,
} from "@/cloud/webhooks/WebhookHeadersInput";

type UseWebhookConfigOptions = {
  initialUrl?: string;
  initialHeaders?: Record<string, string>;
};

export type WebhookConfig = ReturnType<typeof useWebhookConfig>;

export function useWebhookConfig({
  initialUrl = "",
  initialHeaders,
}: UseWebhookConfigOptions = {}) {
  const [url, setUrl] = useState(initialUrl);
  const [initial] = useState(() => {
    const headers = { ...initialHeaders };
    const authorization = headers.Authorization;
    const basic = authorization?.startsWith("Basic ");
    const bearer = authorization?.startsWith("Bearer ");
    if (basic || bearer) delete headers.Authorization;
    return {
      type: basic ? AuthType.Basic : bearer ? AuthType.Bearer : AuthType.None,
      masked: basic ? "****" : "",
      token: bearer ? authorization.substring(7) : "",
      headers: Object.entries(headers).map(([key, value], index) => ({
        key, value, id: 'initial-header-' + index, error: "",
      })),
    };
  });
  const [authenticationType, setAuthenticationType] = useState<string>(initial.type);
  const [username, setUsername] = useState(initial.masked);
  const [password, setPassword] = useState(initial.masked);
  const [bearerToken, setBearerToken] = useState(initial.token);
  const [customAuthName, setCustomAuthName] = useState("");
  const [customAuthValue, setCustomAuthValue] = useState("");
  const [httpHeaders, setHttpHeaders] = useReducer(httpHeadersReducer, initial.headers);
  const [headerError, setHeaderError] = useState(false);
  const isEditing = !!initialUrl;

  const urlError = useMemo(() => {
    if (url === "") return "";
    if (!validator.isValidUrl(url)) {
      return "Please enter a valid url, e.g., https://api.example.com/webhook";
    }
    return "";
  }, [url]);

  const authHeaderConflict = useMemo(() => {
    return (
      httpHeaders.some(
        (header) => header.key.toLowerCase() === "authorization",
      ) &&
      (authenticationType === AuthType.Basic ||
        authenticationType === AuthType.Bearer)
    );
  }, [httpHeaders, authenticationType]);

  const canContinueToHeaders = useMemo(() => {
    if (!url || urlError !== "") return false;
    switch (authenticationType) {
      case AuthType.None:
        return true;
      case AuthType.Basic:
        return username !== "" && password !== "";
      case AuthType.Bearer:
        return bearerToken !== "";
      case AuthType.Custom:
        return customAuthName !== "" && customAuthValue !== "";
      default:
        return false;
    }
  }, [
    url,
    urlError,
    authenticationType,
    username,
    password,
    bearerToken,
    customAuthName,
    customAuthValue,
  ]);

  const canSave = canContinueToHeaders && !headerError && !authHeaderConflict;

  const formatHeaders = (
    options?: { undefinedOnEmpty?: boolean },
  ): Record<string, string> | undefined => {
    const headersObject = httpHeaders.reduce(
      (obj: Record<string, string>, header) => {
        if (header.key && header.value) {
          obj[header.key] = header.value;
        }
        return obj;
      },
      {},
    );
    if (authenticationType === AuthType.Basic) {
      let credentials = btoa(`${username}:${password}`);
      if (username.includes("****") || password.includes("****")) {
        credentials = "****";
      }
      headersObject["Authorization"] = `Basic ${credentials}`;
    } else if (authenticationType === AuthType.Bearer) {
      headersObject["Authorization"] = `Bearer ${bearerToken}`;
    }
    if (authenticationType === AuthType.Custom) {
      headersObject[customAuthName] = customAuthValue;
    }
    if (options?.undefinedOnEmpty && Object.keys(headersObject).length === 0) {
      return;
    }
    return headersObject;
  };

  return {
    // URL
    url,
    setUrl,
    urlError,
    // Auth
    authenticationType,
    setAuthenticationType,
    username,
    setUsername,
    password,
    setPassword,
    bearerToken,
    setBearerToken,
    customAuthName,
    setCustomAuthName,
    customAuthValue,
    setCustomAuthValue,
    // Headers
    httpHeaders,
    setHttpHeaders,
    headerError,
    setHeaderError,
    // Derived
    isEditing,
    authHeaderConflict,
    canContinueToHeaders,
    canSave,
    formatHeaders,
  };
}
