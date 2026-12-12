import { useMutation } from "@tanstack/react-query";
import { tokenStorage } from "../../lib/token";
import { authService } from "../../services/auth.service";

export function useRegister() {
  return useMutation({
    mutationFn: authService.register,
    onSuccess: ({ accessToken }) => tokenStorage.set(accessToken),
  });
}
