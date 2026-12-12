import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { tokenStorage } from "../../lib/token";

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return () => {
    tokenStorage.clear();
    queryClient.clear(); // never show the next user the previous user's documents
    router.replace("/");
  };
}
