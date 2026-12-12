import { DocStatus } from "../types/documents";

export const isProcessing = (status: DocStatus) =>
  status === "uploaded" || status === "processing";
