import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { deliveriesApi } from "~/lib/api/deliveries";
import { ordersApi } from "~/lib/api/orders";
import { customersApi } from "~/lib/api/customers";
import { warehousesApi } from "~/lib/api/warehouses";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatDate } from "~/lib/utils";
import type { Delivery } from "~/types";

export function Deliveries() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Delivery | null>(null);
  const [form, setForm] = useState({ date: "", deliveryDate: "", status: "PENDING", notes: "", orderId: "", customerId: "", warehouseId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["deliveries"], queryFn: deliveriesApi.list });
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: ordersApi.list });
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });
  const { data: warehouses = [] } = useQuery({ queryKey: ["warehouses"], queryFn: warehousesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Delivery>) =>
      editing ? deliveriesApi.update(editing.id, payload) : deliveriesApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["deliveries"] }); setModalOpen(false); setEditing(null); },
  });

  const openCreate = () => { setEditing(null); setForm({ date: new Date().toISOString().split("T")[0], deliveryDate: "", status: "PENDING", notes: "", orderId: "", customerId: "", warehouseId: "" }); setModalOpen(true); };

  const columns: Column<Delivery>[] = [
    { key: "deliveryNumber", label: "Del #", render: (d) => <span className="font-mono text-xs font-medium">{d.deliveryNumber || `DEL-${d.id}`}</span> },
    { key: "date", label: "Date", render: (d) => formatDate(d.date) },
    { key: "customer", label: "Customer", render: (d) => d.customer?.name || d.order?.customer?.name || "—" },
    { key: "order", label: "Order #", render: (d) => d.order?.orderNumber || "—" },
    { key: "status", label: "Status", render: (d) => <StatusBadge status={d.status} /> },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Delivery" title="Deliveries" subtitle="Track goods dispatched to customers" emptyMessage="No deliveries yet." />
      <FormModal title={editing ? "Edit Delivery" : "New Delivery"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, deliveryDate: form.deliveryDate || undefined, status: form.status as Delivery["status"], notes: form.notes || undefined, order: form.orderId ? { id: parseInt(form.orderId) } as never : undefined, customer: form.customerId ? { id: parseInt(form.customerId) } as never : undefined, warehouse: form.warehouseId ? { id: parseInt(form.warehouseId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
          <FormField label="Delivery Date"><input className={inputClass} type="date" value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} /></FormField>
        </div>
        <FormField label="Order"><select className={selectClass} value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })}><option value="">Select order...</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.orderNumber || `ORD-${o.id}`} — {o.customer?.name || ""}</option>)}</select></FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Customer"><select className={selectClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}><option value="">Select...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></FormField>
          <FormField label="Warehouse"><select className={selectClass} value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}><option value="">Select...</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></FormField>
        </div>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="PENDING">Pending</option><option value="DISPATCHED">Dispatched</option><option value="DELIVERED">Delivered</option><option value="CANCELLED">Cancelled</option></select></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
