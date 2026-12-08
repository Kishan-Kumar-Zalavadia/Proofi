export type BadgeProvider = "credly" | "leetcode" | "github";
const usernamePattern = /^[a-zA-Z0-9_-]{1,39}$/;
const providerHosts: Record<BadgeProvider, string[]> = {
  credly: ["credly.com", "www.credly.com"],
  leetcode: ["leetcode.com", "www.leetcode.com"],
  github: ["github.com", "www.github.com"],
};
export function parseProviderIdentifier(provider: BadgeProvider, value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed.includes("/") && !trimmed.includes(":") && usernamePattern.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
    if (url.protocol !== "https:" || !providerHosts[provider].includes(url.hostname.toLowerCase())) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    const candidate = provider === "credly" && parts[0] === "users" && parts.length === 2
      ? parts[1]
      : provider === "leetcode" && parts[0] === "u" && parts.length === 2
        ? parts[1]
        : parts.length === 1 ? parts[0] : null;
    return candidate && usernamePattern.test(candidate) ? candidate : null;
  } catch {
    return usernamePattern.test(trimmed) ? trimmed : null;
  }
}
export function isSafeProviderImage(value: string | null | undefined): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port && ["images.credly.com", "cdn.credly.com", "leetcode.com", "assets.leetcode.com", "github.githubassets.com"].includes(url.hostname.toLowerCase());
  } catch { return false; }
}
export function normaliseCredentialUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch { return null; }
}
