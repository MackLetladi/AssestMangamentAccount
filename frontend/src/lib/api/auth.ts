import { apiClient } from "./client";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}

export interface AppUserDto {
  id: number;
  username: string;
  fullName: string;
  email?: string;
  active: boolean;
  createdAt?: string;
  roles: { id: number; name: string }[];
}

export interface RoleDto {
  id: number;
  name: string;
  description?: string;
  permissions: PermissionDto[];
  createdAt?: string;
}

export interface PermissionDto {
  id: number;
  code: string;
  description: string;
  module: string;
}

export const authApi = {
  login: (data: LoginRequest) => apiClient.post<LoginResponse>("/auth/login", data),
  me: () => apiClient.get<LoginResponse>("/auth/me"),
};

export const adminApi = {
  // Users
  listUsers: () => apiClient.get<AppUserDto[]>("/admin/users"),
  getUser: (id: number) => apiClient.get<AppUserDto>(`/admin/users/${id}`),
  createUser: (data: { username: string; password: string; fullName: string; email?: string; roleIds?: number[] }) =>
    apiClient.post<AppUserDto>("/admin/users", data),
  updateUser: (id: number, data: { fullName?: string; email?: string; password?: string; active?: boolean; roleIds?: number[] }) =>
    apiClient.put<AppUserDto>(`/admin/users/${id}`, data),
  deleteUser: (id: number) => apiClient.delete(`/admin/users/${id}`),

  // Roles
  listRoles: () => apiClient.get<RoleDto[]>("/admin/roles"),
  getRole: (id: number) => apiClient.get<RoleDto>(`/admin/roles/${id}`),
  createRole: (data: { name: string; description?: string; permissionIds?: number[] }) =>
    apiClient.post<RoleDto>("/admin/roles", data),
  updateRole: (id: number, data: { name?: string; description?: string; permissionIds?: number[] }) =>
    apiClient.put<RoleDto>(`/admin/roles/${id}`, data),
  deleteRole: (id: number) => apiClient.delete(`/admin/roles/${id}`),

  // Permissions
  listPermissions: () => apiClient.get<PermissionDto[]>("/admin/permissions"),
};
