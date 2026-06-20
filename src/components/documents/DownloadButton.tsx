"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { getDocumentUrl } from "@/actions/documents";

export function DownloadButton({ documentId }: { documentId: string }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function open() {
    setLoading(true);
    setErr(null);
    const res = await getDocumentUrl(documentId);
    setLoading(false);
    if (res.url) window.open(res.url, "_blank", "noopener");
    else setErr(res.error ?? "Error");
  }

  return (
    <button
      type="button"
      onClick={open}
      className="inline-flex items-center gap-1 text-xs font-bold text-brand-greenDark hover:underline"
      title={err ?? "Abrir documento"}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
      {err ? err : "Ver"}
    </button>
  );
}
