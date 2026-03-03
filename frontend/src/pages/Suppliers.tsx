import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { suppliersApi } from "~/lib/api/suppliers";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass } from "~/components/ui/FormModal";
import type { Supplier } from "~/types";

export function Suppliers() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", contactPerson: "", vatNumber: "", paymentTerms: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["suppliers"], queryFn: suppliersApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Supplier>) =>
      editing ? suppliersApi.update(editing.id, payload) : suppliersApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["suppliers"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => suppliersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ name: "", email: "", phone: "", contactPerson: "", vatNumber: "", paymentTerms: "" }); setModalOpen(true); };
  const openEdit = (s: Supplier) => { setEditing(s); setForm({ name: s.name, email: s.email || "", phone: s.phone || "", contactPerson: s.contactPerson || "", vatNumber: s.vatNumber || "", paymentTerms: s.paymentTerms || "" }); setModalOpen(true); };

  const columns: Column<Supplier>[] = [
    { key: "name", label: "Name", render: (s) => <span className="font-medium">{s.name}</span> },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "contactPerson", label: "Contact" },
    { key: "paymentTerms", label: "Payment Terms" },
    { key: "actions", label: "", render: (s) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(s); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(s.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Supplier" searchField="name" searchPlaceholder="Search suppliers..." title="Suppliers" subtitle="Manage supplier records" emptyMessage="No suppliers yet." />
      <FormModal title={editing ? "Edit Supplier" : "New Supplier"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ name: form.name, email: form.email || undefined, phone: form.phone || undefined, contactPerson: form.contactPerson || undefined, vatNumber: form.vatNumber || undefined, paymentTerms: form.paymentTerms || undefined }); }} isSubmitting={saveMutation.isPending}>
        <FormField label="Name" required><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Email"><input className={inputClass} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></FormField>
          <FormField label="Phone"><input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></FormField>
        </div>
        <FormField label="Contact Person"><input className={inputClass} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} /></FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="VAT Number"><input className={inputClass} value={form.vatNumber} onChange={(e) => setForm({ ...form, vatNumber: e.target.value })} /></FormField>
          <FormField label="Payment Terms"><input className={inputClass} value={form.paymentTerms} onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })} /></FormField>
        </div>
      </FormModal>
    </>
  );
}
