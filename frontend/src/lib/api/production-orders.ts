import { apiClient } from "./client";
import type { ProductionOrder, BillOfMaterials } from "~/types";

export const productionOrdersApi = {
  list: () => apiClient.get<ProductionOrder[]>("/api/production-orders"),
  getById: (id: number) => apiClient.get<ProductionOrder>(`/api/production-orders/${id}`),
  create: (data: Partial<ProductionOrder>) => apiClient.post<ProductionOrder>("/api/production-orders", data),
  update: (id: number, data: Partial<ProductionOrder>) => apiClient.put<ProductionOrder>(`/api/production-orders/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/production-orders/${id}`),
};

export const bomApi = {
  list: () => apiClient.get<BillOfMaterials[]>("/api/bom"),
  getById: (id: number) => apiClient.get<BillOfMaterials>(`/api/bom/${id}`),
  create: (data: Partial<BillOfMaterials>) => apiClient.post<BillOfMaterials>("/api/bom", data),
  update: (id: number, data: Partial<BillOfMaterials>) => apiClient.put<BillOfMaterials>(`/api/bom/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/bom/${id}`),
};
