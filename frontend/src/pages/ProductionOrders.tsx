import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productionOrdersApi } from "~/lib/api/production-orders";
import { productsApi } from "~/lib/api/products";
import { warehousesApi } from "~/lib/api/warehouses";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatDate } from "~/lib/utils";
import type { ProductionOrder } from "~/types";

export function ProductionOrders() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductionOrder | null>(null);
  const [form, setForm] = useState({ date: "", plannedStartDate: "", plannedEndDate: "", quantityToProduce: "", status: "DRAFT", notes: "", productId: "", warehouseId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["production-orders"], queryFn: productionOrdersApi.list });
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: productsApi.list });
  const { data: warehouses = [] } = useQuery({ queryKey: ["warehouses"], queryFn: warehousesApi.list });

  const productionProducts = products.filter((p) => p.productType === "PRODUCTION");

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<ProductionOrder>) =>
      editing ? productionOrdersApi.update(editing.id, payload) : productionOrdersApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["production-orders"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productionOrdersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["production-orders"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ date: new Date().toISOString().split("T")[0], plannedStartDate: "", plannedEndDate: "", quantityToProduce: "", status: "DRAFT", notes: "", productId: "", warehouseId: "" }); setModalOpen(true); };
  const openEdit = (po: ProductionOrder) => { setEditing(po); setForm({ date: po.date, plannedStartDate: po.plannedStartDate || "", plannedEndDate: po.plannedEndDate || "", quantityToProduce: po.quantityToProduce.toString(), status: po.status, notes: po.notes || "", productId: po.product?.id?.toString() || "", warehouseId: po.warehouse?.id?.toString() || "" }); setModalOpen(true); };

  const columns: Column<ProductionOrder>[] = [
    { key: "prodOrderNumber", label: "PRD #", render: (po) => <span className="font-mono text-xs font-medium">{po.prodOrderNumber || `PRD-${po.id}`}</span> },
    { key: "date", label: "Date", render: (po) => formatDate(po.date) },
    { key: "product", label: "Product", render: (po) => po.product?.name || "—" },
    { key: "quantityToProduce", label: "Qty to Produce", className: "text-right" },
    { key: "quantityProduced", label: "Qty Produced", className: "text-right", render: (po) => po.quantityProduced ?? 0 },
    { key: "status", label: "Status", render: (po) => <StatusBadge status={po.status} /> },
    { key: "actions", label: "", render: (po) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(po); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(po.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Production Order" title="Production Orders" subtitle="Manage manufacturing and production" emptyMessage="No production orders yet." />
      <FormModal title={editing ? "Edit Production Order" : "New Production Order"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, plannedStartDate: form.plannedStartDate || undefined, plannedEndDate: form.plannedEndDate || undefined, quantityToProduce: parseInt(form.quantityToProduce), status: form.status as ProductionOrder["status"], notes: form.notes || undefined, product: form.productId ? { id: parseInt(form.productId) } as never : undefined, warehouse: form.warehouseId ? { id: parseInt(form.warehouseId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
        <FormField label="Product (Production Type)" required><select className={selectClass} value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} required><option value="">Select product...</option>{productionProducts.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}</select></FormField>
        <FormField label="Quantity to Produce" required><input className={inputClass} type="number" value={form.quantityToProduce} onChange={(e) => setForm({ ...form, quantityToProduce: e.target.value })} required /></FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Planned Start"><input className={inputClass} type="date" value={form.plannedStartDate} onChange={(e) => setForm({ ...form, plannedStartDate: e.target.value })} /></FormField>
          <FormField label="Planned End"><input className={inputClass} type="date" value={form.plannedEndDate} onChange={(e) => setForm({ ...form, plannedEndDate: e.target.value })} /></FormField>
        </div>
        <FormField label="Warehouse"><select className={selectClass} value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}><option value="">Select...</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></FormField>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="DRAFT">Draft</option><option value="PLANNED">Planned</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
