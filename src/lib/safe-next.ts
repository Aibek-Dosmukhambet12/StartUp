/** Безопасный внутренний путь после входа (без open-redirect) */
export function safeInternalPath(next: string | null): string | null {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return null;
}
