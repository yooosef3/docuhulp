import { useQuery } from "@tanstack/react-query";
import { isProcessing } from "../../lib/document-status";
import { queryKeys } from "../../lib/query-keys";
import { documentsService } from "../../services/documents.service";

export function useDocuments() {
  return useQuery({
    queryKey: queryKeys.documents.all,
    queryFn: documentsService.list,
    // keep polling while any document is still being processed
    refetchInterval: (query) =>
      query.state.data?.some((d) => isProcessing(d.status)) ? 3000 : false,
  });
}
