import { apiClient } from "./client";
import type { GoodsReceivedNote } from "~/types";

export const grnsApi = {
  list: () => apiClient.get<GoodsReceivedNote[]>("/api/grns"),
  getById: (id: number) => apiClient.get<GoodsReceivedNote>(`/api/grns/${id}`),
  create: (data: Partial<GoodsReceivedNote>) => apiClient.post<GoodsReceivedNote>("/api/grns", data),
  update: (id: number, data: Partial<GoodsReceivedNote>) => apiClient.put<GoodsReceivedNote>(`/api/grns/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/grns/${id}`),
};
