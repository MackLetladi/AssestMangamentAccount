import { apiClient } from "./client";
import type { Delivery } from "~/types";

export const deliveriesApi = {
  list: () => apiClient.get<Delivery[]>("/api/deliveries"),
  getById: (id: number) => apiClient.get<Delivery>(`/api/deliveries/${id}`),
  create: (data: Partial<Delivery>) => apiClient.post<Delivery>("/api/deliveries", data),
  update: (id: number, data: Partial<Delivery>) => apiClient.put<Delivery>(`/api/deliveries/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/deliveries/${id}`),
};
