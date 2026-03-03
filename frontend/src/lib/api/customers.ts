import { apiClient } from "./client";
import type { Customer } from "~/types";

export const customersApi = {
  list: () => apiClient.get<Customer[]>("/api/customers"),
  getById: (id: number) => apiClient.get<Customer>(`/api/customers/${id}`),
  create: (data: Partial<Customer>) => apiClient.post<Customer>("/api/customers", data),
  update: (id: number, data: Partial<Customer>) => apiClient.put<Customer>(`/api/customers/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/customers/${id}`),
};
