import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { invoicesApi } from "~/lib/api/invoices";
import { customersApi } from "~/lib/api/customers";
import { ordersApi } from "~/lib/api/orders";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "~/lib/utils";
import type { Invoice } from "~/types";

export function Invoices() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Invoice | null>(null);
  const [form, setForm] = useState({ date: "", dueDate: "", status: "DRAFT", notes: "", customerId: "", orderId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["invoices"], queryFn: invoicesApi.list });
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: ordersApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Invoice>) =>
      editing ? invoicesApi.update(editing.id, payload) : invoicesApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["invoices"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => invoicesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["invoices"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ date: new Date().toISOString().split("T")[0], dueDate: "", status: "DRAFT", notes: "", customerId: "", orderId: "" }); setModalOpen(true); };
  const openEdit = (inv: Invoice) => { setEditing(inv); setForm({ date: inv.date, dueDate: inv.dueDate || "", status: inv.status, notes: inv.notes || "", customerId: inv.customer?.id?.toString() || "", orderId: inv.order?.id?.toString() || "" }); setModalOpen(true); };

  const columns: Column<Invoice>[] = [
    { key: "invoiceNumber", label: "Invoice #", render: (i) => <span className="font-mono text-xs font-medium">{i.invoiceNumber || `INV-${i.id}`}</span> },
    { key: "date", label: "Date", render: (i) => formatDate(i.date) },
    { key: "dueDate", label: "Due Date", render: (i) => formatDate(i.dueDate) },
    { key: "customer", label: "Customer", render: (i) => i.customer?.name || "—" },
    { key: "status", label: "Status", render: (i) => <StatusBadge status={i.status} /> },
    { key: "total", label: "Total", render: (i) => formatCurrency(i.total), className: "text-right" },
    { key: "balance", label: "Balance", render: (i) => formatCurrency(i.balance), className: "text-right" },
    { key: "actions", label: "", render: (i) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(i); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(i.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Invoice" title="Invoices" subtitle="Manage customer invoices and billing" emptyMessage="No invoices yet." />
      <FormModal title={editing ? "Edit Invoice" : "New Invoice"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, dueDate: form.dueDate || undefined, status: form.status as Invoice["status"], notes: form.notes || undefined, customer: form.customerId ? { id: parseInt(form.customerId) } as never : undefined, order: form.orderId ? { id: parseInt(form.orderId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
          <FormField label="Due Date"><input className={inputClass} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></FormField>
        </div>
        <FormField label="Customer" required><select className={selectClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required><option value="">Select customer...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></FormField>
        <FormField label="Order"><select className={selectClass} value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })}><option value="">Select order...</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.orderNumber || `ORD-${o.id}`}</option>)}</select></FormField>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="DRAFT">Draft</option><option value="SENT">Sent</option><option value="PARTIAL">Partial</option><option value="PAID">Paid</option><option value="OVERDUE">Overdue</option><option value="CANCELLED">Cancelled</option></select></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
