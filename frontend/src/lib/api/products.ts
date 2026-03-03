import { apiClient } from "./client";
import type { Product } from "~/types";

export const productsApi = {
  list: () => apiClient.get<Product[]>("/api/products"),
  getById: (id: number) => apiClient.get<Product>(`/api/products/${id}`),
  create: (data: Partial<Product>) => apiClient.post<Product>("/api/products", data),
  update: (id: number, data: Partial<Product>) => apiClient.put<Product>(`/api/products/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/products/${id}`),
};
