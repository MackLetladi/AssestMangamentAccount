import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { grnsApi } from "~/lib/api/grns";
import { purchaseOrdersApi } from "~/lib/api/purchase-orders";
import { suppliersApi } from "~/lib/api/suppliers";
import { warehousesApi } from "~/lib/api/warehouses";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatDate } from "~/lib/utils";
import type { GoodsReceivedNote } from "~/types";

export function GoodsReceived() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GoodsReceivedNote | null>(null);
  const [form, setForm] = useState({ receivedDate: "", status: "PENDING", notes: "", purchaseOrderId: "", supplierId: "", warehouseId: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["grns"], queryFn: grnsApi.list });
  const { data: pos = [] } = useQuery({ queryKey: ["purchase-orders"], queryFn: purchaseOrdersApi.list });
  const { data: suppliers = [] } = useQuery({ queryKey: ["suppliers"], queryFn: suppliersApi.list });
  const { data: warehouses = [] } = useQuery({ queryKey: ["warehouses"], queryFn: warehousesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<GoodsReceivedNote>) =>
      editing ? grnsApi.update(editing.id, payload) : grnsApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["grns"] }); setModalOpen(false); setEditing(null); },
  });

  const openCreate = () => { setEditing(null); setForm({ receivedDate: new Date().toISOString().split("T")[0], status: "PENDING", notes: "", purchaseOrderId: "", supplierId: "", warehouseId: "" }); setModalOpen(true); };

  const columns: Column<GoodsReceivedNote>[] = [
    { key: "grnNumber", label: "GRN #", render: (g) => <span className="font-mono text-xs font-medium">{g.grnNumber || `GRN-${g.id}`}</span> },
    { key: "receivedDate", label: "Received Date", render: (g) => formatDate(g.receivedDate) },
    { key: "supplier", label: "Supplier", render: (g) => g.supplier?.name || "—" },
    { key: "purchaseOrder", label: "PO #", render: (g) => g.purchaseOrder?.poNumber || "—" },
    { key: "status", label: "Status", render: (g) => <StatusBadge status={g.status} /> },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New GRN" title="Goods Received Notes" subtitle="Record incoming goods from suppliers" emptyMessage="No GRNs yet." />
      <FormModal title={editing ? "Edit GRN" : "New GRN"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ receivedDate: form.receivedDate, status: form.status as GoodsReceivedNote["status"], notes: form.notes || undefined, purchaseOrder: form.purchaseOrderId ? { id: parseInt(form.purchaseOrderId) } as never : undefined, supplier: form.supplierId ? { id: parseInt(form.supplierId) } as never : undefined, warehouse: form.warehouseId ? { id: parseInt(form.warehouseId) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <FormField label="Received Date" required><input className={inputClass} type="date" value={form.receivedDate} onChange={(e) => setForm({ ...form, receivedDate: e.target.value })} required /></FormField>
        <FormField label="Purchase Order"><select className={selectClass} value={form.purchaseOrderId} onChange={(e) => setForm({ ...form, purchaseOrderId: e.target.value })}><option value="">Select PO...</option>{pos.map((p) => <option key={p.id} value={p.id}>{p.poNumber || `PO-${p.id}`}</option>)}</select></FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Supplier"><select className={selectClass} value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}><option value="">Select...</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></FormField>
          <FormField label="Warehouse"><select className={selectClass} value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}><option value="">Select...</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></FormField>
        </div>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="PENDING">Pending</option><option value="INSPECTED">Inspected</option><option value="ACCEPTED">Accepted</option><option value="REJECTED">Rejected</option></select></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
