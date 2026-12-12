export const queryKeys = {
  documents: {
    all: ["documents"] as const,
    detail: (id: string) => ["documents", id] as const,
    chunks: (id: string) => ["documents", id, "chunks"] as const,
    alerts: (id: string) => ["documents", id, "alerts"] as const,
  },
};
