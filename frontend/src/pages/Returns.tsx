import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { returnsApi } from "~/lib/api/returns";
import { customersApi } from "~/lib/api/customers";
import { invoicesApi } from "~/lib/api/invoices";
import { warehousesApi } from "~/lib/api/warehouses";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatDate } from "~/lib/utils";
import type { Return } from "~/types";

export function Returns() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ date: "", status: "PENDING", reason: "", notes: "", customerId: "", invoiceId: "", warehouseId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["returns"], queryFn: returnsApi.list });
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });
  const { data: invoices = [] } = useQuery({ queryKey: ["invoices"], queryFn: invoicesApi.list });
  const { data: warehouses = [] } = useQuery({ queryKey: ["warehouses"], queryFn: warehousesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Return>) => returnsApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["returns"] }); setModalOpen(false); },
  });

  const columns: Column<Return>[] = [
    { key: "returnNumber", label: "Return #", render: (r) => <span className="font-mono text-xs font-medium">{r.returnNumber || `RET-${r.id}`}</span> },
    { key: "date", label: "Date", render: (r) => formatDate(r.date) },
    { key: "customer", label: "Customer", render: (r) => r.customer?.name || "—" },
    { key: "reason", label: "Reason", render: (r) => r.reason || "—" },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={() => { setForm({ date: new Date().toISOString().split("T")[0], status: "PENDING", reason: "", notes: "", customerId: "", invoiceId: "", warehouseId: "" }); setModalOpen(true); }} addLabel="New Return" title="Returns" subtitle="Manage product returns from customers" emptyMessage="No returns yet." />
      <FormModal title="New Return" isOpen={modalOpen} onClose={() => setModalOpen(false)} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, status: form.status as Return["status"], reason: form.reason || undefined, notes: form.notes || undefined, customer: form.customerId ? { id: parseInt(form.customerId) } as never : undefined, invoice: form.invoiceId ? { id: parseInt(form.invoiceId) } as never : undefined, warehouse: form.warehouseId ? { id: parseInt(form.warehouseId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
        <FormField label="Customer"><select className={selectClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}><option value="">Select...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></FormField>
        <FormField label="Invoice"><select className={selectClass} value={form.invoiceId} onChange={(e) => setForm({ ...form, invoiceId: e.target.value })}><option value="">Select invoice...</option>{invoices.map((i) => <option key={i.id} value={i.id}>{i.invoiceNumber || `INV-${i.id}`}</option>)}</select></FormField>
        <FormField label="Warehouse"><select className={selectClass} value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}><option value="">Select...</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></FormField>
        <FormField label="Reason"><input className={inputClass} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
