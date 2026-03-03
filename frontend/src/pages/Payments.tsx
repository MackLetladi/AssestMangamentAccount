import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "~/lib/api/payments";
import { invoicesApi } from "~/lib/api/invoices";
import { customersApi } from "~/lib/api/customers";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "~/lib/utils";
import type { Payment } from "~/types";

export function Payments() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [form, setForm] = useState({ paymentDate: "", amount: "", paymentMethod: "EFT", reference: "", status: "PENDING", notes: "", invoiceId: "", customerId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["payments"], queryFn: paymentsApi.list });
  const { data: invoices = [] } = useQuery({ queryKey: ["invoices"], queryFn: invoicesApi.list });
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Payment>) =>
      editing ? paymentsApi.update(editing.id, payload) : paymentsApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["payments"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => paymentsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["payments"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ paymentDate: new Date().toISOString().split("T")[0], amount: "", paymentMethod: "EFT", reference: "", status: "PENDING", notes: "", invoiceId: "", customerId: "" }); setModalOpen(true); };
  const openEdit = (p: Payment) => { setEditing(p); setForm({ paymentDate: p.paymentDate, amount: p.amount.toString(), paymentMethod: p.paymentMethod, reference: p.reference || "", status: p.status, notes: p.notes || "", invoiceId: p.invoice?.id?.toString() || "", customerId: p.customer?.id?.toString() || "" }); setModalOpen(true); };

  const columns: Column<Payment>[] = [
    { key: "paymentNumber", label: "Payment #", render: (p) => <span className="font-mono text-xs font-medium">{p.paymentNumber || `PAY-${p.id}`}</span> },
    { key: "paymentDate", label: "Date", render: (p) => formatDate(p.paymentDate) },
    { key: "customer", label: "Customer", render: (p) => p.customer?.name || "—" },
    { key: "paymentMethod", label: "Method", render: (p) => <StatusBadge status={p.paymentMethod} /> },
    { key: "status", label: "Status", render: (p) => <StatusBadge status={p.status} /> },
    { key: "amount", label: "Amount", render: (p) => formatCurrency(p.amount), className: "text-right" },
    { key: "actions", label: "", render: (p) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(p); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(p.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="Record Payment" title="Payments" subtitle="Track customer payments" emptyMessage="No payments recorded yet." />
      <FormModal title={editing ? "Edit Payment" : "Record Payment"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ paymentDate: form.paymentDate, amount: parseFloat(form.amount), paymentMethod: form.paymentMethod as Payment["paymentMethod"], reference: form.reference || undefined, status: form.status as Payment["status"], notes: form.notes || undefined, invoice: form.invoiceId ? { id: parseInt(form.invoiceId) } as never : undefined, customer: form.customerId ? { id: parseInt(form.customerId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Payment Date" required><input className={inputClass} type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} required /></FormField>
          <FormField label="Amount" required><input className={inputClass} type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></FormField>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Payment Method" required><select className={selectClass} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}><option value="EFT">EFT</option><option value="CASH">Cash</option><option value="CARD">Card</option><option value="CHEQUE">Cheque</option></select></FormField>
          <FormField label="Reference"><input className={inputClass} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></FormField>
        </div>
        <FormField label="Customer"><select className={selectClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}><option value="">Select...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></FormField>
        <FormField label="Invoice"><select className={selectClass} value={form.invoiceId} onChange={(e) => setForm({ ...form, invoiceId: e.target.value })}><option value="">Select invoice...</option>{invoices.map((i) => <option key={i.id} value={i.id}>{i.invoiceNumber || `INV-${i.id}`} — {formatCurrency(i.total)}</option>)}</select></FormField>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="PENDING">Pending</option><option value="CONFIRMED">Confirmed</option><option value="REVERSED">Reversed</option></select></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
