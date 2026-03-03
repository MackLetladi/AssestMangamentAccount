import { apiClient } from "./client";
import type { Quotation } from "~/types";

export const quotationsApi = {
  list: () => apiClient.get<Quotation[]>("/api/quotations"),
  getById: (id: number) => apiClient.get<Quotation>(`/api/quotations/${id}`),
  create: (data: Partial<Quotation>) => apiClient.post<Quotation>("/api/quotations", data),
  update: (id: number, data: Partial<Quotation>) => apiClient.put<Quotation>(`/api/quotations/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/quotations/${id}`),
};
