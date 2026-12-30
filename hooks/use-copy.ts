import { useState } from "react";

// Copies text to the clipboard; `copied` stays true for two seconds after.
export function useCopy() {
  const [copied, setCopied] = useState(false);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: what it copies is on the page too.
      setCopied(false);
    }
  };

  return { copied, copy };
}
