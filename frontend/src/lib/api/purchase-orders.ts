import { apiClient } from "./client";
import type { PurchaseOrder } from "~/types";

export const purchaseOrdersApi = {
  list: () => apiClient.get<PurchaseOrder[]>("/api/purchase-orders"),
  getById: (id: number) => apiClient.get<PurchaseOrder>(`/api/purchase-orders/${id}`),
  create: (data: Partial<PurchaseOrder>) => apiClient.post<PurchaseOrder>("/api/purchase-orders", data),
  update: (id: number, data: Partial<PurchaseOrder>) => apiClient.put<PurchaseOrder>(`/api/purchase-orders/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/purchase-orders/${id}`),
};
