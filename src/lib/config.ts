const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
function assertHttpUrl(value: string, key: string): string {
  let parsed: URL;
  try { parsed = new URL(value); } catch { throw new Error(`${key} must be an absolute URL`); }
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error(`${key} must be an HTTP(S) URL without embedded credentials`);
  return parsed.toString().replace(/\/$/, "");
}
export const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || undefined,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined,
  siteUrl: assertHttpUrl(siteUrl, "NEXT_PUBLIC_SITE_URL"),
} as const;
export const isSupabaseConfigured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
