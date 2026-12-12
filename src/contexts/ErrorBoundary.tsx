import { notify } from "@components/Notification";
import { IconCircleX } from "@tabler/icons-react";
import { ErrorResponse } from "@utils/api";
import React, { useEffect, useState } from "react";

type Props = {
  children: React.ReactNode;
};

const ErrorBoundaryContext = React.createContext(
  {} as {
    setError: (error: ErrorResponse) => void;
    error: ErrorResponse | undefined;
  },
);

export default function ErrorBoundaryProvider({ children }: Props) {
  const [error, setError] = useState<ErrorResponse>();
  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => {
      const firstCharUpper = error.message.charAt(0).toUpperCase();
      const message = firstCharUpper + error.message.slice(1);
      notify({
        title: `Request failed with status code ${error.code}`,
        description: "Error: " + message,
        icon: <IconCircleX size={24} />,
        backgroundColor: "bg-red-500",
        duration: 10000,
        requestId: error.requestId,
      });
      setError(undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [error]);

  return (
    <ErrorBoundaryContext.Provider value={{ setError, error }}>
      {children}
    </ErrorBoundaryContext.Provider>
  );
}

export const useErrorBoundary = () => {
  return React.useContext(ErrorBoundaryContext);
};
