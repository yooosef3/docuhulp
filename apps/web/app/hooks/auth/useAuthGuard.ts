import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { tokenStorage } from "../../lib/token";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

// Returns true when a token exists. Redirects to the login page otherwise.
export function useAuthGuard() {
  const router = useRouter();
  const hasToken = useSyncExternalStore(
    subscribe,
    () => tokenStorage.get() !== null,
    () => false, // server render: never show private content
  );

  useEffect(() => {
    if (!tokenStorage.get()) router.replace("/");
  }, [router]);

  return hasToken;
}
