import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bomApi } from "~/lib/api/production-orders";
import { productsApi } from "~/lib/api/products";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import type { BillOfMaterials as BOM } from "~/types";

export function BillOfMaterials() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BOM | null>(null);
  const [form, setForm] = useState({ productionProductId: "", componentProductId: "", quantityRequired: "", unitOfMeasure: "", wasteFactorPct: "", notes: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["bom"], queryFn: bomApi.list });
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: productsApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<BOM>) =>
      editing ? bomApi.update(editing.id, payload) : bomApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["bom"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => bomApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bom"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ productionProductId: "", componentProductId: "", quantityRequired: "", unitOfMeasure: "", wasteFactorPct: "", notes: "" }); setModalOpen(true); };
  const openEdit = (b: BOM) => { setEditing(b); setForm({ productionProductId: b.productionProduct?.id?.toString() || "", componentProductId: b.componentProduct?.id?.toString() || "", quantityRequired: b.quantityRequired.toString(), unitOfMeasure: b.unitOfMeasure || "", wasteFactorPct: b.wasteFactorPct?.toString() || "", notes: b.notes || "" }); setModalOpen(true); };

  const columns: Column<BOM>[] = [
    { key: "productionProduct", label: "Production Product", render: (b) => <span className="font-medium">{b.productionProduct?.name || "—"}</span> },
    { key: "componentProduct", label: "Component (Raw Material)", render: (b) => b.componentProduct?.name || "—" },
    { key: "quantityRequired", label: "Qty Required", className: "text-right" },
    { key: "unitOfMeasure", label: "UoM" },
    { key: "wasteFactorPct", label: "Waste %", render: (b) => b.wasteFactorPct != null ? `${b.wasteFactorPct}%` : "—", className: "text-right" },
    { key: "actions", label: "", render: (b) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(b); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(b.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New BOM Entry" title="Bill of Materials" subtitle="Define recipes — link production items to raw materials" emptyMessage="No BOM entries yet." />
      <FormModal title={editing ? "Edit BOM Entry" : "New BOM Entry"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ productionProduct: form.productionProductId ? { id: parseInt(form.productionProductId) } as never : undefined, componentProduct: form.componentProductId ? { id: parseInt(form.componentProductId) } as never : undefined, quantityRequired: parseFloat(form.quantityRequired), unitOfMeasure: form.unitOfMeasure || undefined, wasteFactorPct: form.wasteFactorPct ? parseFloat(form.wasteFactorPct) : undefined, notes: form.notes || undefined }); }} isSubmitting={saveMutation.isPending}>
        <FormField label="Production Product" required><select className={selectClass} value={form.productionProductId} onChange={(e) => setForm({ ...form, productionProductId: e.target.value })} required><option value="">Select product...</option>{products.filter((p) => p.productType === "PRODUCTION").map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}</select></FormField>
        <FormField label="Component (Raw Material)" required><select className={selectClass} value={form.componentProductId} onChange={(e) => setForm({ ...form, componentProductId: e.target.value })} required><option value="">Select component...</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}</select></FormField>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Qty Required" required><input className={inputClass} type="number" step="0.01" value={form.quantityRequired} onChange={(e) => setForm({ ...form, quantityRequired: e.target.value })} required /></FormField>
          <FormField label="Unit of Measure"><input className={inputClass} value={form.unitOfMeasure} onChange={(e) => setForm({ ...form, unitOfMeasure: e.target.value })} /></FormField>
          <FormField label="Waste Factor %"><input className={inputClass} type="number" step="0.01" value={form.wasteFactorPct} onChange={(e) => setForm({ ...form, wasteFactorPct: e.target.value })} /></FormField>
        </div>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
