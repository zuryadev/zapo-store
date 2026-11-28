const SAFE_BASE = "http://zapo.local";

/** Keep post-login navigation on this site. */
export function safeReturnPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") return fallback;

  const candidate = value.trim();
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001F\u007F]/.test(candidate)) return fallback;

  try {
    const url = new URL(candidate, SAFE_BASE);
    if (url.origin !== SAFE_BASE) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

export function loginWithNext(next: unknown): string {
  return `/login?next=${encodeURIComponent(safeReturnPath(next))}`;
}
