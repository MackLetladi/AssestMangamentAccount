import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { taxRatesApi } from "~/lib/api/tax-rates";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass } from "~/components/ui/FormModal";
import type { TaxRate } from "~/types";

export function TaxRates() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TaxRate | null>(null);
  const [form, setForm] = useState({ name: "", rate: "", code: "", description: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["tax-rates"], queryFn: taxRatesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<TaxRate>) =>
      editing ? taxRatesApi.update(editing.id, payload) : taxRatesApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["tax-rates"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => taxRatesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tax-rates"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ name: "", rate: "", code: "", description: "" }); setModalOpen(true); };
  const openEdit = (t: TaxRate) => { setEditing(t); setForm({ name: t.name, rate: t.rate.toString(), code: t.code || "", description: t.description || "" }); setModalOpen(true); };

  const columns: Column<TaxRate>[] = [
    { key: "code", label: "Code", render: (t) => <span className="font-mono text-xs">{t.code || "-"}</span> },
    { key: "name", label: "Name", render: (t) => <span className="font-medium">{t.name}</span> },
    { key: "rate", label: "Rate", render: (t) => `${t.rate}%`, className: "text-right" },
    { key: "description", label: "Description" },
    { key: "actions", label: "", render: (t) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(t); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(t.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Tax Rate" searchField="name" searchPlaceholder="Search tax rates..." title="Tax Rates" subtitle="Manage VAT and tax rate configurations" emptyMessage="No tax rates yet." />
      <FormModal title={editing ? "Edit Tax Rate" : "New Tax Rate"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ name: form.name, rate: parseFloat(form.rate), code: form.code || undefined, description: form.description || undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Name" required><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
          <FormField label="Code"><input className={inputClass} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. VAT15" /></FormField>
        </div>
        <FormField label="Rate (%)" required><input className={inputClass} type="number" step="0.01" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} required /></FormField>
        <FormField label="Description"><input className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
