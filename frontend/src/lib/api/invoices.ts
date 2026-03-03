import { apiClient } from "./client";
import type { Invoice } from "~/types";

export const invoicesApi = {
  list: () => apiClient.get<Invoice[]>("/api/invoices"),
  getById: (id: number) => apiClient.get<Invoice>(`/api/invoices/${id}`),
  create: (data: Partial<Invoice>) => apiClient.post<Invoice>("/api/invoices", data),
  update: (id: number, data: Partial<Invoice>) => apiClient.put<Invoice>(`/api/invoices/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/invoices/${id}`),
};
