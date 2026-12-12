import { useEffect } from "react";

// Updates the height of a <textarea> when the value changes.
const useAutosizeTextArea = (
  textAreaRef: HTMLTextAreaElement | null,
  value: string,
) => {
  useEffect(() => {
    if (textAreaRef) {
      textAreaRef.style.setProperty("height", "42px");
      textAreaRef.style.setProperty("height", textAreaRef.scrollHeight + "px");
    }
  }, [textAreaRef, value]);
};

export default useAutosizeTextArea;
