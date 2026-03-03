import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, type AppUserDto, type RoleDto } from "~/lib/api/auth";

export function AdminUsers() {
  const qc = useQueryClient();
  const { data: users = [], isLoading } = useQuery({ queryKey: ["admin-users"], queryFn: adminApi.listUsers });
  const { data: roles = [] } = useQuery<RoleDto[]>({ queryKey: ["admin-roles"], queryFn: adminApi.listRoles });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AppUserDto | null>(null);
  const [form, setForm] = useState({ username: "", password: "", fullName: "", email: "", roleIds: [] as number[] });

  const openCreate = () => {
    setEditing(null);
    setForm({ username: "", password: "", fullName: "", email: "", roleIds: [] });
    setModalOpen(true);
  };

  const openEdit = (u: AppUserDto) => {
    setEditing(u);
    setForm({ username: u.username, password: "", fullName: u.fullName, email: u.email || "", roleIds: u.roles.map(r => r.id) });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editing) {
        return adminApi.updateUser(editing.id, {
          fullName: form.fullName, email: form.email || undefined,
          password: form.password || undefined, roleIds: form.roleIds,
        });
      }
      return adminApi.createUser({
        username: form.username, password: form.password,
        fullName: form.fullName, email: form.email || undefined, roleIds: form.roleIds,
      });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); setModalOpen(false); },
  });

  const toggleMutation = useMutation({
    mutationFn: (u: AppUserDto) => adminApi.updateUser(u.id, { active: !u.active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const toggleRole = (roleId: number) => {
    setForm(f => ({
      ...f,
      roleIds: f.roleIds.includes(roleId) ? f.roleIds.filter(r => r !== roleId) : [...f.roleIds, roleId],
    }));
  };

  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[var(--color-sage-green)] focus:border-transparent outline-none";

  if (isLoading) return <div className="p-6 text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Create users and assign roles</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 bg-[var(--color-sage-green)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition">
          + New User
        </button>
      </div>

      {/* Users table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Username</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Full Name</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Roles</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{u.username}</td>
                <td className="px-4 py-3">{u.fullName}</td>
                <td className="px-4 py-3 text-gray-500">{u.email || "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {u.roles.map(r => (
                      <span key={r.id} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">{r.name}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${u.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {u.active ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(u)} className="text-blue-600 hover:underline text-xs">Edit</button>
                  <button onClick={() => toggleMutation.mutate(u)} className="text-amber-600 hover:underline text-xs">
                    {u.active ? "Disable" : "Enable"}
                  </button>
                  {u.username !== "admin" && (
                    <button onClick={() => { if (confirm("Delete this user?")) deleteMutation.mutate(u.id); }} className="text-red-600 hover:underline text-xs">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <div className="p-8 text-center text-gray-400">No users found</div>}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold">{editing ? "Edit User" : "Create User"}</h2>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="p-6 space-y-4">
              {!editing && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
                  <input className={inputClass} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{editing ? "New Password (leave blank to keep)" : "Password *"}</label>
                <input className={inputClass} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required={!editing} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input className={inputClass} value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input className={inputClass} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Roles</label>
                <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3">
                  {roles.map(r => (
                    <label key={r.id} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.roleIds.includes(r.id)} onChange={() => toggleRole(r.id)} className="rounded" />
                      <span className="text-sm">{r.name}</span>
                      {r.description && <span className="text-xs text-gray-400">— {r.description}</span>}
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={saveMutation.isPending} className="px-4 py-2 text-sm bg-[var(--color-sage-green)] text-white rounded-lg hover:opacity-90 disabled:opacity-50">
                  {saveMutation.isPending ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
