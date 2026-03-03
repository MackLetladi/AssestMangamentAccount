import { apiClient } from "./client";
import type { Return } from "~/types";

export const returnsApi = {
  list: () => apiClient.get<Return[]>("/api/returns"),
  getById: (id: number) => apiClient.get<Return>(`/api/returns/${id}`),
  create: (data: Partial<Return>) => apiClient.post<Return>("/api/returns", data),
  update: (id: number, data: Partial<Return>) => apiClient.put<Return>(`/api/returns/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/returns/${id}`),
};
