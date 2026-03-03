import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ordersApi } from "~/lib/api/orders";
import { customersApi } from "~/lib/api/customers";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "~/lib/utils";
import type { Order } from "~/types";

export function Orders() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Order | null>(null);
  const [form, setForm] = useState({ date: "", status: "DRAFT", notes: "", customerId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["orders"], queryFn: ordersApi.list });
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Order>) =>
      editing ? ordersApi.update(editing.id, payload) : ordersApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["orders"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => ordersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ date: new Date().toISOString().split("T")[0], status: "DRAFT", notes: "", customerId: "" }); setModalOpen(true); };
  const openEdit = (o: Order) => { setEditing(o); setForm({ date: o.date, status: o.status, notes: o.notes || "", customerId: o.customer?.id?.toString() || "" }); setModalOpen(true); };

  const columns: Column<Order>[] = [
    { key: "orderNumber", label: "Order #", render: (o) => <span className="font-mono text-xs font-medium">{o.orderNumber || `ORD-${o.id}`}</span> },
    { key: "date", label: "Date", render: (o) => formatDate(o.date) },
    { key: "customer", label: "Customer", render: (o) => o.customer?.name || "—" },
    { key: "status", label: "Status", render: (o) => <StatusBadge status={o.status} /> },
    { key: "total", label: "Total", render: (o) => formatCurrency(o.total), className: "text-right" },
    { key: "actions", label: "", render: (o) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(o); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(o.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Order" title="Sales Orders" subtitle="Manage customer orders" emptyMessage="No orders yet." />
      <FormModal title={editing ? "Edit Order" : "New Order"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, status: form.status as Order["status"], notes: form.notes || undefined, customer: form.customerId ? { id: parseInt(form.customerId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
        <FormField label="Customer" required><select className={selectClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required><option value="">Select customer...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></FormField>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="DRAFT">Draft</option><option value="CONFIRMED">Confirmed</option><option value="PARTIAL">Partial</option><option value="FULFILLED">Fulfilled</option><option value="CANCELLED">Cancelled</option></select></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
