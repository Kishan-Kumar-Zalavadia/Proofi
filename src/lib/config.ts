const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const ollamaBaseUrl = process.env.NEXT_PUBLIC_OLLAMA_BASE_URL || "http://127.0.0.1:11434";
function assertHttpUrl(value: string, key: string): string {
  let parsed: URL;
  try { parsed = new URL(value); } catch { throw new Error(`${key} must be an absolute URL`); }
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error(`${key} must be an HTTP(S) URL without embedded credentials`);
  return parsed.toString().replace(/\/$/, "");
}
const checkedOllamaUrl = assertHttpUrl(ollamaBaseUrl, "NEXT_PUBLIC_OLLAMA_BASE_URL");
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(checkedOllamaUrl).hostname)) {
  throw new Error("Ollama must use a loopback address; remote inference is not supported");
}
export const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || undefined,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined,
  siteUrl: assertHttpUrl(siteUrl, "NEXT_PUBLIC_SITE_URL"),
  ollamaBaseUrl: checkedOllamaUrl,
  ollamaModel: process.env.NEXT_PUBLIC_OLLAMA_MODEL || "qwen3.5:4b",
} as const;
export const isSupabaseConfigured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
