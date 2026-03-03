import { apiClient } from "./client";
import type { Stock, StockMovement } from "~/types";

export const stockApi = {
  list: () => apiClient.get<Stock[]>("/api/stock"),
  getById: (id: number) => apiClient.get<Stock>(`/api/stock/${id}`),
  getByProduct: (productId: number) => apiClient.get<Stock[]>(`/api/stock/product/${productId}`),
  getByWarehouse: (warehouseId: number) => apiClient.get<Stock[]>(`/api/stock/warehouse/${warehouseId}`),
  getLowStock: () => apiClient.get<Stock[]>("/api/stock/low-stock"),
};

export const stockMovementsApi = {
  list: () => apiClient.get<StockMovement[]>("/api/stock-movements"),
  getByProduct: (productId: number) => apiClient.get<StockMovement[]>(`/api/stock-movements/product/${productId}`),
};
