import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../lib/query-keys";
import { documentsService } from "../../services/documents.service";

export function useDocumentAlerts(id: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.documents.alerts(id),
    queryFn: () => documentsService.alerts(id),
    enabled,
  });
}
