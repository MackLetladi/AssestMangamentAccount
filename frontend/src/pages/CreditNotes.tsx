import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { creditNotesApi } from "~/lib/api/credit-notes";
import { customersApi } from "~/lib/api/customers";
import { invoicesApi } from "~/lib/api/invoices";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "~/lib/utils";
import type { CreditNote } from "~/types";

export function CreditNotes() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CreditNote | null>(null);
  const [form, setForm] = useState({ date: "", amount: "", reason: "", status: "DRAFT", customerId: "", invoiceId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["credit-notes"], queryFn: creditNotesApi.list });
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });
  const { data: invoices = [] } = useQuery({ queryKey: ["invoices"], queryFn: invoicesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<CreditNote>) =>
      editing ? creditNotesApi.update(editing.id, payload) : creditNotesApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["credit-notes"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => creditNotesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["credit-notes"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ date: new Date().toISOString().split("T")[0], amount: "", reason: "", status: "DRAFT", customerId: "", invoiceId: "" }); setModalOpen(true); };
  const openEdit = (cn: CreditNote) => { setEditing(cn); setForm({ date: cn.date, amount: cn.amount.toString(), reason: cn.reason || "", status: cn.status, customerId: cn.customer?.id?.toString() || "", invoiceId: cn.invoice?.id?.toString() || "" }); setModalOpen(true); };

  const columns: Column<CreditNote>[] = [
    { key: "cnNumber", label: "CN #", render: (cn) => <span className="font-mono text-xs font-medium">{cn.cnNumber || `CN-${cn.id}`}</span> },
    { key: "date", label: "Date", render: (cn) => formatDate(cn.date) },
    { key: "customer", label: "Customer", render: (cn) => cn.customer?.name || "—" },
    { key: "reason", label: "Reason", render: (cn) => cn.reason || "—" },
    { key: "status", label: "Status", render: (cn) => <StatusBadge status={cn.status} /> },
    { key: "amount", label: "Amount", render: (cn) => formatCurrency(cn.amount), className: "text-right" },
    { key: "actions", label: "", render: (cn) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(cn); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(cn.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Credit Note" title="Credit Notes" subtitle="Issue credit notes against invoices" emptyMessage="No credit notes yet." />
      <FormModal title={editing ? "Edit Credit Note" : "New Credit Note"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, amount: parseFloat(form.amount), reason: form.reason || undefined, status: form.status as CreditNote["status"], customer: form.customerId ? { id: parseInt(form.customerId) } as never : undefined, invoice: form.invoiceId ? { id: parseInt(form.invoiceId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
          <FormField label="Amount" required><input className={inputClass} type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></FormField>
        </div>
        <FormField label="Customer"><select className={selectClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}><option value="">Select...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></FormField>
        <FormField label="Invoice"><select className={selectClass} value={form.invoiceId} onChange={(e) => setForm({ ...form, invoiceId: e.target.value })}><option value="">Select invoice...</option>{invoices.map((i) => <option key={i.id} value={i.id}>{i.invoiceNumber || `INV-${i.id}`}</option>)}</select></FormField>
        <FormField label="Reason"><input className={inputClass} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></FormField>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="DRAFT">Draft</option><option value="ISSUED">Issued</option><option value="APPLIED">Applied</option></select></FormField>
      </FormModal>
    </>
  );
}
