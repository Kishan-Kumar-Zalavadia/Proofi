"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Search, Trash2 } from "lucide-react";
import { identityColor } from "@/lib/identity-color";

export type PickerOption = { id?: string; name: string; kind: "default" | "custom" };

export function SearchablePicker({
  label,
  value,
  placeholder,
  options,
  required = false,
  onChange,
  onCreate,
  onRemove,
  onRestoreDefaults,
  canRestoreDefaults = false,
}: {
  label: string;
  value: string;
  placeholder: string;
  options: PickerOption[];
  required?: boolean;
  onChange: (value: string) => void;
  onCreate: (value: string) => Promise<boolean>;
  onRemove: (option: PickerOption) => void;
  onRestoreDefaults: () => void;
  canRestoreDefaults?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const filtered = useMemo(() => options.filter((option) => option.name.toLowerCase().includes(search.trim().toLowerCase())), [options, search]);
  const exact = options.some((option) => option.name.toLowerCase() === search.trim().toLowerCase());

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: MouseEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const closeEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("mousedown", closeOutside); document.removeEventListener("keydown", closeEscape); };
  }, [open]);

  async function create(name: string) {
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean || saving) return;
    setSaving(true);
    const ok = await onCreate(clean);
    setSaving(false);
    if (ok) { onChange(clean); setSearch(""); setNewName(""); setCreating(false); setOpen(false); }
  }

  return <div className="picker-field">
    <span className="picker-label">{label}{required && <i aria-hidden="true"> *</i>}</span>
    <div className="searchable-picker" ref={root}>
      <button type="button" className="picker-trigger" role="combobox" aria-label={label} aria-required={required} aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen((current) => !current)}>
        <span className={value ? "picker-value" : "picker-placeholder"}>{value && <i className="identity-dot" style={{ backgroundColor: identityColor(value) }}/ >}{value || placeholder}</span><ChevronDown size={16}/>
      </button>
      {open && <div className="picker-popover">
        <label className="picker-search"><Search size={15}/><input autoFocus onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${label.toLowerCase()}…`}/></label>
        <div className="picker-options" role="listbox" aria-label={label}>
          {filtered.length === 0 && <p className="picker-no-results">No matching {label.toLowerCase()}.</p>}
          {filtered.map((option) => <div className="picker-option" key={`${option.kind}-${option.id || option.name}`}>
            <button type="button" role="option" aria-selected={value === option.name} onClick={() => { onChange(option.name); setOpen(false); setSearch(""); }}><span className="picker-option-name"><i className="identity-dot" style={{ backgroundColor: identityColor(option.name) }}/><span>{option.name}<small>{option.kind === "custom" ? "Custom" : "Popular"}</small></span></span>{value === option.name && <Check size={15}/>}</button>
            <button type="button" className="picker-remove" aria-label={`Remove ${option.name}`} title={option.kind === "custom" ? `Delete custom ${label.toLowerCase()}` : `Hide default ${label.toLowerCase()}`} onClick={() => onRemove(option)}><Trash2 size={14}/></button>
          </div>)}
        </div>
        {search.trim() && !exact && <button type="button" className="picker-create-match" disabled={saving} onClick={() => create(search)}><Plus size={15}/>{saving ? "Adding…" : `Create “${search.trim()}”`}</button>}
        {creating ? <div className="picker-create-form"><input type="text" autoFocus maxLength={80} value={newName} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void create(newName); } }} onChange={(event) => setNewName(event.target.value)} placeholder={`New ${label.toLowerCase()}`}/><button type="button" disabled={!newName.trim() || saving} onClick={() => void create(newName)}>{saving ? "Saving…" : "Add"}</button><button type="button" onClick={() => { setCreating(false); setNewName(""); }}>Cancel</button></div> : <div className="picker-footer"><button type="button" onClick={() => { setCreating(true); setNewName(search); }}><Plus size={14}/>Create custom {label.toLowerCase()}</button>{canRestoreDefaults && <button type="button" onClick={onRestoreDefaults}>Restore defaults</button>}</div>}
      </div>}
    </div>
  </div>;
}
