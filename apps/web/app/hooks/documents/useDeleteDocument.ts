import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../lib/query-keys";
import { documentsService } from "../../services/documents.service";

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: documentsService.remove,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.documents.all,
        exact: true,
      }),
  });
}
