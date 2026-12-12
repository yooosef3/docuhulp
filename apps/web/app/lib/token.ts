const TOKEN_KEY = "docuhulp_token";

// Dev setup: the token lives in localStorage. For production, prefer an
// httpOnly cookie set by the API (note this in an ADR).
export const tokenStorage = {
  get: (): string | null =>
    typeof window === "undefined"
      ? null
      : window.localStorage.getItem(TOKEN_KEY),
  set: (token: string) => window.localStorage.setItem(TOKEN_KEY, token),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};
