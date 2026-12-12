import { useMutation } from "@tanstack/react-query";
import { tokenStorage } from "../../lib/token";
import { authService } from "../../services/auth.service";

export function useLogin() {
  return useMutation({
    mutationFn: authService.login,
    onSuccess: ({ accessToken }) => tokenStorage.set(accessToken),
  });
}
