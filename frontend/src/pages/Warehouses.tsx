import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { warehousesApi } from "~/lib/api/warehouses";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass } from "~/components/ui/FormModal";
import type { Warehouse } from "~/types";

export function Warehouses() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [form, setForm] = useState({ name: "", code: "", location: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["warehouses"], queryFn: warehousesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Warehouse>) =>
      editing ? warehousesApi.update(editing.id, payload) : warehousesApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["warehouses"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => warehousesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ name: "", code: "", location: "" }); setModalOpen(true); };
  const openEdit = (w: Warehouse) => { setEditing(w); setForm({ name: w.name, code: w.code, location: w.location || "" }); setModalOpen(true); };

  const columns: Column<Warehouse>[] = [
    { key: "code", label: "Code", render: (w) => <span className="font-mono text-xs">{w.code}</span> },
    { key: "name", label: "Name", render: (w) => <span className="font-medium">{w.name}</span> },
    { key: "location", label: "Location" },
    { key: "actions", label: "", render: (w) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(w); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(w.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Warehouse" searchField="name" searchPlaceholder="Search warehouses..." title="Warehouses" subtitle="Manage warehouse locations" emptyMessage="No warehouses yet." />
      <FormModal title={editing ? "Edit Warehouse" : "New Warehouse"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ name: form.name, code: form.code, location: form.location || undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Name" required><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
          <FormField label="Code" required><input className={inputClass} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></FormField>
        </div>
        <FormField label="Location"><input className={inputClass} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
