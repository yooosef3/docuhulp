import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../lib/query-keys";
import { documentsService } from "../../services/documents.service";

export function useDocumentChunks(id: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.documents.chunks(id),
    queryFn: () => documentsService.chunks(id),
    enabled,
  });
}
