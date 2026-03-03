import { apiClient } from "./client";
import type { CreditNote } from "~/types";

export const creditNotesApi = {
  list: () => apiClient.get<CreditNote[]>("/api/credit-notes"),
  getById: (id: number) => apiClient.get<CreditNote>(`/api/credit-notes/${id}`),
  create: (data: Partial<CreditNote>) => apiClient.post<CreditNote>("/api/credit-notes", data),
  update: (id: number, data: Partial<CreditNote>) => apiClient.put<CreditNote>(`/api/credit-notes/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/credit-notes/${id}`),
};
