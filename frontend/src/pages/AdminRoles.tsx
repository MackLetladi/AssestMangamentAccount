import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, type RoleDto, type PermissionDto } from "~/lib/api/auth";

export function AdminRoles() {
  const qc = useQueryClient();
  const { data: roles = [], isLoading } = useQuery({ queryKey: ["admin-roles"], queryFn: adminApi.listRoles });
  const { data: permissions = [] } = useQuery<PermissionDto[]>({ queryKey: ["admin-permissions"], queryFn: adminApi.listPermissions });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RoleDto | null>(null);
  const [form, setForm] = useState({ name: "", description: "", permissionIds: [] as number[] });

  // Group permissions by module
  const grouped = permissions.reduce<Record<string, PermissionDto[]>>((acc, p) => {
    (acc[p.module] = acc[p.module] || []).push(p);
    return acc;
  }, {});

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "", permissionIds: [] });
    setModalOpen(true);
  };

  const openEdit = (r: RoleDto) => {
    setEditing(r);
    setForm({ name: r.name, description: r.description || "", permissionIds: r.permissions.map(p => p.id) });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editing) {
        return adminApi.updateRole(editing.id, { name: form.name, description: form.description || undefined, permissionIds: form.permissionIds });
      }
      return adminApi.createRole({ name: form.name, description: form.description || undefined, permissionIds: form.permissionIds });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-roles"] }); setModalOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteRole(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-roles"] }),
  });

  const togglePermission = (permId: number) => {
    setForm(f => ({
      ...f,
      permissionIds: f.permissionIds.includes(permId) ? f.permissionIds.filter(p => p !== permId) : [...f.permissionIds, permId],
    }));
  };

  const toggleModule = (module: string) => {
    const modulePermIds = grouped[module].map(p => p.id);
    const allSelected = modulePermIds.every(id => form.permissionIds.includes(id));
    setForm(f => ({
      ...f,
      permissionIds: allSelected
        ? f.permissionIds.filter(id => !modulePermIds.includes(id))
        : [...new Set([...f.permissionIds, ...modulePermIds])],
    }));
  };

  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[var(--color-sage-green)] focus:border-transparent outline-none";

  if (isLoading) return <div className="p-6 text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Role Management</h1>
          <p className="text-sm text-gray-500 mt-1">Create roles and assign permissions</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 bg-[var(--color-sage-green)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition">
          + New Role
        </button>
      </div>

      {/* Roles table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Role Name</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Description</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Permissions</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {roles.map(r => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.name}</td>
                <td className="px-4 py-3 text-gray-500">{r.description || "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1 max-w-md">
                    {r.permissions.slice(0, 5).map(p => (
                      <span key={p.id} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[11px]">{p.code}</span>
                    ))}
                    {r.permissions.length > 5 && (
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[11px] font-medium">+{r.permissions.length - 5} more</span>
                    )}
                    {r.permissions.length === 0 && <span className="text-xs text-gray-400">None</span>}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">{r.permissions.length} permission{r.permissions.length !== 1 ? "s" : ""}</div>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(r)} className="text-blue-600 hover:underline text-xs">Edit</button>
                  {r.name !== "ADMIN" && (
                    <button onClick={() => { if (confirm("Delete this role?")) deleteMutation.mutate(r.id); }} className="text-red-600 hover:underline text-xs">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {roles.length === 0 && <div className="p-8 text-center text-gray-400">No roles found</div>}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold">{editing ? "Edit Role" : "Create Role"}</h2>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role Name *</label>
                <input className={inputClass} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="e.g. SALES_REP" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input className={inputClass} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Optional description" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
                <div className="border border-gray-200 rounded-lg max-h-80 overflow-y-auto">
                  {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([module, perms]) => {
                    const allSelected = perms.every(p => form.permissionIds.includes(p.id));
                    const someSelected = perms.some(p => form.permissionIds.includes(p.id));
                    return (
                      <div key={module} className="border-b border-gray-100 last:border-b-0">
                        <label className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 cursor-pointer hover:bg-gray-100">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            ref={el => { if (el) el.indeterminate = someSelected && !allSelected; }}
                            onChange={() => toggleModule(module)}
                            className="rounded"
                          />
                          <span className="text-sm font-medium text-gray-700">{module}</span>
                          <span className="text-xs text-gray-400 ml-auto">{perms.filter(p => form.permissionIds.includes(p.id)).length}/{perms.length}</span>
                        </label>
                        <div className="px-4 py-2 space-y-1.5">
                          {perms.map(p => (
                            <label key={p.id} className="flex items-center gap-2 cursor-pointer pl-4">
                              <input type="checkbox" checked={form.permissionIds.includes(p.id)} onChange={() => togglePermission(p.id)} className="rounded" />
                              <span className="text-sm text-gray-600">{p.description}</span>
                              <span className="text-[10px] text-gray-400 ml-auto">{p.code}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}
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
