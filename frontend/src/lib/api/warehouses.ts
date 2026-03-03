import { apiClient } from "./client";
import type { Warehouse } from "~/types";

export const warehousesApi = {
  list: () => apiClient.get<Warehouse[]>("/api/warehouses"),
  getById: (id: number) => apiClient.get<Warehouse>(`/api/warehouses/${id}`),
  create: (data: Partial<Warehouse>) => apiClient.post<Warehouse>("/api/warehouses", data),
  update: (id: number, data: Partial<Warehouse>) => apiClient.put<Warehouse>(`/api/warehouses/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/warehouses/${id}`),
};
