import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { purchaseOrdersApi } from "~/lib/api/purchase-orders";
import { suppliersApi } from "~/lib/api/suppliers";
import { warehousesApi } from "~/lib/api/warehouses";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "~/lib/utils";
import type { PurchaseOrder } from "~/types";

export function PurchaseOrders() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PurchaseOrder | null>(null);
  const [form, setForm] = useState({ date: "", expectedDeliveryDate: "", status: "DRAFT", notes: "", supplierId: "", warehouseId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["purchase-orders"], queryFn: purchaseOrdersApi.list });
  const { data: suppliers = [] } = useQuery({ queryKey: ["suppliers"], queryFn: suppliersApi.list });
  const { data: warehouses = [] } = useQuery({ queryKey: ["warehouses"], queryFn: warehousesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<PurchaseOrder>) =>
      editing ? purchaseOrdersApi.update(editing.id, payload) : purchaseOrdersApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["purchase-orders"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => purchaseOrdersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["purchase-orders"] }),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ date: new Date().toISOString().split("T")[0], expectedDeliveryDate: "", status: "DRAFT", notes: "", supplierId: "", warehouseId: "" });
    setModalOpen(true);
  };
  const openEdit = (po: PurchaseOrder) => {
    setEditing(po);
    setForm({ date: po.date, expectedDeliveryDate: po.expectedDeliveryDate || "", status: po.status, notes: po.notes || "", supplierId: po.supplier?.id?.toString() || "", warehouseId: po.warehouse?.id?.toString() || "" });
    setModalOpen(true);
  };

  const columns: Column<PurchaseOrder>[] = [
    { key: "poNumber", label: "PO #", render: (po) => <span className="font-mono text-xs font-medium">{po.poNumber || `PO-${po.id}`}</span> },
    { key: "date", label: "Date", render: (po) => formatDate(po.date) },
    { key: "supplier", label: "Supplier", render: (po) => po.supplier?.name || "—" },
    { key: "status", label: "Status", render: (po) => <StatusBadge status={po.status} /> },
    { key: "total", label: "Total", render: (po) => formatCurrency(po.total), className: "text-right" },
    { key: "actions", label: "", render: (po) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(po); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(po.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Purchase Order" title="Purchase Orders" subtitle="Manage purchasing and stock-in" emptyMessage="No purchase orders yet." />
      <FormModal title={editing ? "Edit Purchase Order" : "New Purchase Order"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, expectedDeliveryDate: form.expectedDeliveryDate || undefined, status: form.status as PurchaseOrder["status"], notes: form.notes || undefined, supplier: form.supplierId ? { id: parseInt(form.supplierId) } as never : undefined, warehouse: form.warehouseId ? { id: parseInt(form.warehouseId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
          <FormField label="Expected Delivery"><input className={inputClass} type="date" value={form.expectedDeliveryDate} onChange={(e) => setForm({ ...form, expectedDeliveryDate: e.target.value })} /></FormField>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Supplier" required>
            <select className={selectClass} value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} required>
              <option value="">Select supplier...</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </FormField>
          <FormField label="Warehouse">
            <select className={selectClass} value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}>
              <option value="">Select warehouse...</option>
              {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </FormField>
        </div>
        <FormField label="Status">
          <select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="DRAFT">Draft</option><option value="SENT">Sent</option><option value="PARTIAL">Partial</option><option value="RECEIVED">Received</option><option value="CANCELLED">Cancelled</option>
          </select>
        </FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
