import { useCallback, useState } from "react";

// Copies text to the clipboard and flags `copied` for `resetAfter` milliseconds.
const useCopyToClipboard = (resetAfter = 2000) => {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (text) => {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), resetAfter);
    },
    [resetAfter]
  );

  return { copied, copy };
};

export default useCopyToClipboard;
