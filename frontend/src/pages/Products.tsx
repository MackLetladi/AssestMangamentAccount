import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "~/lib/api/products";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatCurrency } from "~/lib/utils";
import type { Product } from "~/types";

export function Products() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", sku: "", description: "", productType: "SALES" as string, unitOfMeasure: "", costPrice: "", reorderLevel: "", reorderQuantity: "", category: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["products"], queryFn: productsApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Product>) =>
      editing ? productsApi.update(editing.id, payload) : productsApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["products"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ name: "", sku: "", description: "", productType: "SALES", unitOfMeasure: "", costPrice: "", reorderLevel: "", reorderQuantity: "", category: "" }); setModalOpen(true); };
  const openEdit = (p: Product) => { setEditing(p); setForm({ name: p.name, sku: p.sku, description: p.description || "", productType: p.productType, unitOfMeasure: p.unitOfMeasure || "", costPrice: p.costPrice?.toString() || "", reorderLevel: p.reorderLevel?.toString() || "", reorderQuantity: p.reorderQuantity?.toString() || "", category: p.category || "" }); setModalOpen(true); };

  const columns: Column<Product>[] = [
    { key: "sku", label: "SKU", render: (p) => <span className="font-mono text-xs">{p.sku}</span> },
    { key: "name", label: "Name", render: (p) => <span className="font-medium">{p.name}</span> },
    { key: "productType", label: "Type", render: (p) => <StatusBadge status={p.productType} /> },
    { key: "category", label: "Category" },
    { key: "costPrice", label: "Cost Price", render: (p) => formatCurrency(p.costPrice), className: "text-right" },
    { key: "unitOfMeasure", label: "UoM" },
    { key: "actions", label: "", render: (p) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(p); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(p.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Product" searchField="name" searchPlaceholder="Search products..." title="Products" subtitle="Product catalogue — Sales, Production & Internal items" emptyMessage="No products yet." />
      <FormModal title={editing ? "Edit Product" : "New Product"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ name: form.name, sku: form.sku, description: form.description || undefined, productType: form.productType as Product["productType"], unitOfMeasure: form.unitOfMeasure || undefined, costPrice: form.costPrice ? parseFloat(form.costPrice) : undefined, reorderLevel: form.reorderLevel ? parseInt(form.reorderLevel) : undefined, reorderQuantity: form.reorderQuantity ? parseInt(form.reorderQuantity) : undefined, category: form.category || undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Name" required><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
          <FormField label="SKU" required><input className={inputClass} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required /></FormField>
        </div>
        <FormField label="Description"><input className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></FormField>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Product Type" required>
            <select className={selectClass} value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })}>
              <option value="SALES">Sales</option>
              <option value="PRODUCTION">Production</option>
              <option value="INTERNAL">Internal</option>
            </select>
          </FormField>
          <FormField label="Unit of Measure"><input className={inputClass} value={form.unitOfMeasure} onChange={(e) => setForm({ ...form, unitOfMeasure: e.target.value })} placeholder="e.g. kg, unit" /></FormField>
          <FormField label="Category"><input className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></FormField>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Cost Price"><input className={inputClass} type="number" step="0.01" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} /></FormField>
          <FormField label="Reorder Level"><input className={inputClass} type="number" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} /></FormField>
          <FormField label="Reorder Qty"><input className={inputClass} type="number" value={form.reorderQuantity} onChange={(e) => setForm({ ...form, reorderQuantity: e.target.value })} /></FormField>
        </div>
      </FormModal>
    </>
  );
}
