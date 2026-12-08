import { createBrowserClient } from "@supabase/ssr";
import { config, isSupabaseConfigured } from "./config";
export const supabase = isSupabaseConfigured ? createBrowserClient(config.supabaseUrl!, config.supabaseAnonKey!) : null;

export type Credential = {
  id: string; user_id: string; title: string; issuer?: string; issuing_organization?: string; description: string | null;
  issued_at: string | null; expires_at: string | null; domain_label: string | null; credential_id: string | null;
  credential_url: string | null; original_file_path?: string | null; image_path?: string | null; visibility: "public" | "private";
  featured: boolean; sort_order: number; source?: string; source_provider?: string; provider_item_id?: string | null; created_at: string;
};
export type ImportedBadge = { title:string; issuer:string; description:string; issued_at:string|null; credential_url:string|null; image_url:string|null; provider_item_id:string };
export type Profile = { id: string; slug: string; display_name: string; headline: string | null; bio: string | null; avatar_path: string | null; default_theme: "light" | "dark"; public_grouping: "domain" | "issuer"; profile_views?: number };
