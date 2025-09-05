import { useState } from "react";

export function useCopyToClipboard() {
  const [copiedId, setCopiedId] = useState('');
  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(`${type}-${text}`);
      setTimeout(() => setCopiedId(''), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };
  return { copiedId, copyToClipboard };
}
