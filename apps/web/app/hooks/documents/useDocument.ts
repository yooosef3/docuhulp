import { useQuery } from "@tanstack/react-query";
import { isProcessing } from "../../lib/document-status";
import { queryKeys } from "../../lib/query-keys";
import { documentsService } from "../../services/documents.service";

export function useDocument(id: string) {
  return useQuery({
    queryKey: queryKeys.documents.detail(id),
    queryFn: () => documentsService.get(id),
    refetchInterval: (query) => {
      const doc = query.state.data;
      return doc && isProcessing(doc.status) ? 3000 : false;
    },
  });
}
