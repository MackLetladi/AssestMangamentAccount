import { apiClient } from "./client";
import type { Payment } from "~/types";

export const paymentsApi = {
  list: () => apiClient.get<Payment[]>("/api/payments"),
  getById: (id: number) => apiClient.get<Payment>(`/api/payments/${id}`),
  create: (data: Partial<Payment>) => apiClient.post<Payment>("/api/payments", data),
  update: (id: number, data: Partial<Payment>) => apiClient.put<Payment>(`/api/payments/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/payments/${id}`),
};
