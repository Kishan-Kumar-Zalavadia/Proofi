"use client";

import { AlertTriangle, X } from "lucide-react";

export function ConfirmDialog({title,message,confirmLabel="Continue",onConfirm,onCancel}:{title:string;message:string;confirmLabel?:string;onConfirm:()=>void;onCancel:()=>void}){
  return <div className="modal-backdrop confirm-backdrop" onMouseDown={event=>event.target===event.currentTarget&&onCancel()}>
    <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
      <button type="button" className="icon-button confirm-close" onClick={onCancel} aria-label="Close"><X size={17}/></button>
      <div className="confirm-icon"><AlertTriangle size={21}/></div><span className="eyebrow">PLEASE CONFIRM</span>
      <h2 id="confirm-title">{title}</h2><p id="confirm-message">{message}</p>
      <footer><button type="button" className="button button-outline" onClick={onCancel}>Cancel</button><button type="button" className="button button-danger" onClick={onConfirm}>{confirmLabel}</button></footer>
    </section>
  </div>;
}
