import { apiClient } from "./client";
import type { InternalRequisition } from "~/types";

export const requisitionsApi = {
  list: () => apiClient.get<InternalRequisition[]>("/api/requisitions"),
  getById: (id: number) => apiClient.get<InternalRequisition>(`/api/requisitions/${id}`),
  create: (data: Partial<InternalRequisition>) => apiClient.post<InternalRequisition>("/api/requisitions", data),
  update: (id: number, data: Partial<InternalRequisition>) => apiClient.put<InternalRequisition>(`/api/requisitions/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/requisitions/${id}`),
};
