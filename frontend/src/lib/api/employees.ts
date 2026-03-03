import { apiClient } from "./client";
import type { Employee } from "~/types";

export const employeesApi = {
  list: () => apiClient.get<Employee[]>("/api/employees"),
  getById: (id: number) => apiClient.get<Employee>(`/api/employees/${id}`),
  create: (data: Partial<Employee>) => apiClient.post<Employee>("/api/employees", data),
  update: (id: number, data: Partial<Employee>) => apiClient.put<Employee>(`/api/employees/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/employees/${id}`),
};
