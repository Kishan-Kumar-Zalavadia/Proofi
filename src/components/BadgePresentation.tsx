"use client";

import { Award, Eye, EyeOff, Pencil, Star, Trash2, X } from "lucide-react";
import { CredentialArtwork } from "@/components/CredentialArtwork";
import { normaliseCredentialUrl } from "@/lib/security";
import type { Credential } from "@/lib/supabase";

export function BadgeTile({ item, onOpen, featured = false, onDropSource }: { item: Credential; onOpen: () => void; featured?: boolean; onDropSource?: (id: string) => void }) {
  const issuer = item.issuing_organization || item.issuer || "";
  return <button type="button" draggable={Boolean(onDropSource)} onDragStart={(event) => event.dataTransfer.setData("text/plain", item.id)} onDragOver={(event) => onDropSource && event.preventDefault()} onDrop={(event) => { if (onDropSource) { event.preventDefault(); const source=event.dataTransfer.getData("text/plain"); if(source&&source!==item.id)onDropSource(source); } }} className={`badge-tile ${item.visibility === "private" ? "is-private" : "is-public"}`} onClick={onOpen} aria-label={`View ${item.title} badge details`}>
    <CredentialArtwork path={item.image_path} kind="badge" title={item.title} issuer={issuer} issuedAt={item.issued_at} openOriginal={false}/>
    {(item.featured||featured) && <span className="badge-tile-star" aria-label="Featured"><Star size={13} fill="currentColor"/></span>}
    {item.visibility === "private" && <span className="badge-tile-hidden"><EyeOff size={14}/>Hidden</span>}
  </button>;
}

export function BadgeDetailsModal({
  item,
  mode,
  onClose,
  onEdit,
  onToggleVisibility,
  onFeature,
  onDelete,
}: {
  item: Credential;
  mode: "owner" | "public";
  onClose: () => void;
  onEdit?: () => void;
  onToggleVisibility?: () => void;
  onFeature?: () => void;
  onDelete?: () => Promise<boolean>;
}) {
  const issuer = item.issuing_organization || item.issuer || "Not specified";
  const sourceUrl = normaliseCredentialUrl(item.credential_url);
  const isOwner = mode === "owner";

  return <div className="modal-backdrop badge-details-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="badge-details-modal" role="dialog" aria-modal="true" aria-labelledby="badge-details-title">
      <header className="badge-details-head"><div><span className="eyebrow">BADGE DETAILS</span><h2 id="badge-details-title">{item.title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close badge details"><X size={18}/></button></header>
      <div className="badge-details-body"><div className="badge-details-art"><CredentialArtwork path={item.image_path} kind="badge" title={item.title} issuer={issuer} issuedAt={item.issued_at} openOriginal={false}/></div>
        <dl className="badge-details-list"><div><dt>Issuing organization</dt><dd>{issuer}</dd></div>{item.domain_label&&<div><dt>Domain</dt><dd>{item.domain_label}</dd></div>}{item.issued_at&&<div><dt>Issued</dt><dd>{new Date(item.issued_at).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"})}</dd></div>}{item.expires_at&&<div><dt>Expires</dt><dd>{new Date(item.expires_at).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"})}</dd></div>}{item.credential_id&&<div><dt>Credential ID</dt><dd>{item.credential_id}</dd></div>}{item.description&&<div className="badge-detail-description"><dt>Description</dt><dd>{item.description}</dd></div>}<div><dt>Visibility</dt><dd><span className={`badge-detail-visibility ${item.visibility}`}>{item.visibility}</span></dd></div>{item.featured&&<div><dt>Collection status</dt><dd>Featured badge</dd></div>}</dl>
      </div>
      <footer className="badge-details-actions">{sourceUrl&&<a className="button button-outline" href={sourceUrl} target="_blank" rel="noreferrer">Open source</a>}{isOwner&&onToggleVisibility&&<button className="button button-outline" onClick={()=>{onToggleVisibility();onClose()}}>{item.visibility==="public"?<><EyeOff size={15}/> Make private</>:<><Eye size={15}/> Make public</>}</button>}{isOwner&&onFeature&&<button className="button button-outline" onClick={()=>{onFeature();onClose()}}><Star size={15} fill={item.featured?"currentColor":"none"}/> {item.featured?"Remove star":"Star badge"}</button>}{isOwner&&onDelete&&<button className="button button-danger" onClick={async()=>{if(await onDelete())onClose()}}><Trash2 size={15}/> Delete</button>}{isOwner&&onEdit&&<button className="button button-dark" onClick={()=>{onEdit();onClose()}}><Pencil size={15}/> Edit badge</button>}<button className="button button-outline badge-details-close" onClick={onClose}><Award size={15}/> Close</button></footer>
    </section>
  </div>;
}
