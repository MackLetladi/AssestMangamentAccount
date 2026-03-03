import { apiClient } from "./client";
import type { Order } from "~/types";

export const ordersApi = {
  list: () => apiClient.get<Order[]>("/api/orders"),
  getById: (id: number) => apiClient.get<Order>(`/api/orders/${id}`),
  create: (data: Partial<Order>) => apiClient.post<Order>("/api/orders", data),
  update: (id: number, data: Partial<Order>) => apiClient.put<Order>(`/api/orders/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/orders/${id}`),
};
