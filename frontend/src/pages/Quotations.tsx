import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { quotationsApi } from "~/lib/api/quotations";
import { customersApi } from "~/lib/api/customers";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "~/lib/utils";
import type { Quotation } from "~/types";

export function Quotations() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Quotation | null>(null);
  const [form, setForm] = useState({ date: "", expiryDate: "", status: "DRAFT", notes: "", customerId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["quotations"], queryFn: quotationsApi.list });
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Quotation>) =>
      editing ? quotationsApi.update(editing.id, payload) : quotationsApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["quotations"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => quotationsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quotations"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ date: new Date().toISOString().split("T")[0], expiryDate: "", status: "DRAFT", notes: "", customerId: "" }); setModalOpen(true); };
  const openEdit = (q: Quotation) => { setEditing(q); setForm({ date: q.date, expiryDate: q.expiryDate || "", status: q.status, notes: q.notes || "", customerId: q.customer?.id?.toString() || "" }); setModalOpen(true); };

  const columns: Column<Quotation>[] = [
    { key: "quoteNumber", label: "Quote #", render: (q) => <span className="font-mono text-xs font-medium">{q.quoteNumber || `QUO-${q.id}`}</span> },
    { key: "date", label: "Date", render: (q) => formatDate(q.date) },
    { key: "customer", label: "Customer", render: (q) => q.customer?.name || "—" },
    { key: "expiryDate", label: "Expires", render: (q) => formatDate(q.expiryDate) },
    { key: "status", label: "Status", render: (q) => <StatusBadge status={q.status} /> },
    { key: "total", label: "Total", render: (q) => formatCurrency(q.total), className: "text-right" },
    { key: "actions", label: "", render: (q) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(q); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(q.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Quotation" title="Quotations" subtitle="Create and manage customer quotes" emptyMessage="No quotations yet." />
      <FormModal title={editing ? "Edit Quotation" : "New Quotation"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, expiryDate: form.expiryDate || undefined, status: form.status as Quotation["status"], notes: form.notes || undefined, customer: form.customerId ? { id: parseInt(form.customerId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
          <FormField label="Expiry Date"><input className={inputClass} type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} /></FormField>
        </div>
        <FormField label="Customer" required><select className={selectClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required><option value="">Select customer...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></FormField>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="DRAFT">Draft</option><option value="SENT">Sent</option><option value="ACCEPTED">Accepted</option><option value="REJECTED">Rejected</option><option value="EXPIRED">Expired</option></select></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
