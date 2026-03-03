import { apiClient } from "./client";
import type { TaxRate } from "~/types";

export const taxRatesApi = {
  list: () => apiClient.get<TaxRate[]>("/api/tax-rates"),
  getById: (id: number) => apiClient.get<TaxRate>(`/api/tax-rates/${id}`),
  create: (data: Partial<TaxRate>) => apiClient.post<TaxRate>("/api/tax-rates", data),
  update: (id: number, data: Partial<TaxRate>) => apiClient.put<TaxRate>(`/api/tax-rates/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/tax-rates/${id}`),
};
