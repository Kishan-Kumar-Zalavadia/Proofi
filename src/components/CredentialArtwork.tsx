"use client";

import { useEffect, useRef, useState } from "react";
import { Award, FileCheck2, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function CredentialArtwork({
  path,
  kind,
  title,
  issuer,
  issuedAt,
  openOriginal = true,
}: {
  path?: string | null;
  kind: "certificate" | "badge";
  title: string;
  issuer: string;
  issuedAt?: string | null;
  openOriginal?: boolean;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const isPdf = Boolean(path?.toLowerCase().endsWith(".pdf"));

  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    setUrl(null);
    setFailed(false);
    if (!path || !supabase) return () => { active = false; };
    void supabase.storage.from("credential-files").download(path).then(({ data, error }) => {
      if (error || !data) { if (active) setFailed(true); return; }
      objectUrl = URL.createObjectURL(data);
      if (active) setUrl(objectUrl);
      else URL.revokeObjectURL(objectUrl);
    });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [path]);

  useEffect(() => {
    if (!url || !isPdf || !canvas.current) return;
    let active = true;
    void (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
        const document = await pdfjs.getDocument(url).promise;
        const page = await document.getPage(1);
        const viewport = page.getViewport({ scale: 1.1 });
        const element = canvas.current;
        const context = element?.getContext("2d");
        if (!element || !context) return;
        element.width = viewport.width;
        element.height = viewport.height;
        await page.render({ canvasContext: context, viewport }).promise;
        if (!active) return;
      } catch { if (active) setFailed(true); }
    })();
    return () => { active = false; };
  }, [url, isPdf]);

  const fallback = <div className={`credential-art-fallback ${kind}`} aria-label={`${kind} artwork placeholder`}>
    <span className="artwork-sparkle"><Sparkles size={18}/></span>
    <div className="artwork-seal">{kind === "badge" ? <Award size={38}/> : <FileCheck2 size={35}/>}</div>
    <small>{kind === "badge" ? "ACHIEVEMENT BADGE" : "CERTIFICATE OF COMPLETION"}</small>
    <strong>{issuer || "Proofi Hub"}</strong>
    <span className="artwork-title">{title}</span>
    {issuedAt && <span className="artwork-year">{new Date(issuedAt).getFullYear()}</span>}
  </div>;
  const preview = url && !failed ? (isPdf ? <canvas className="credential-pdf-preview" ref={canvas}/> : <img src={url} alt={`${title} certificate or badge`}/>) : fallback;
  return <div className={`credential-artwork ${kind} ${isPdf ? "pdf" : ""}`}>
    {url && !failed && openOriginal ? <a className="credential-artwork-link" href={url} target="_blank" rel="noreferrer" aria-label={`Open ${title} original file`}>{preview}</a> : preview}
  </div>;
}
