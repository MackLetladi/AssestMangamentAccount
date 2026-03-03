import { apiClient } from "./client";
import type { Supplier } from "~/types";

export const suppliersApi = {
  list: () => apiClient.get<Supplier[]>("/api/suppliers"),
  getById: (id: number) => apiClient.get<Supplier>(`/api/suppliers/${id}`),
  create: (data: Partial<Supplier>) => apiClient.post<Supplier>("/api/suppliers", data),
  update: (id: number, data: Partial<Supplier>) => apiClient.put<Supplier>(`/api/suppliers/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/suppliers/${id}`),
};
