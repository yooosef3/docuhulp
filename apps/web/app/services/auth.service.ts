import { http } from "../lib/http";
import { AUTH_LINKS } from "../service-links/auth.links";
import type { AuthResponse, Credentials } from "../types/auth";

export const authService = {
  register: (data: Credentials) =>
    http<AuthResponse>(AUTH_LINKS.register, { method: "POST", json: data }),

  login: (data: Credentials) =>
    http<AuthResponse>(AUTH_LINKS.login, { method: "POST", json: data }),
};
