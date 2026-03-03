import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requisitionsApi } from "~/lib/api/requisitions";
import { warehousesApi } from "~/lib/api/warehouses";
import { employeesApi } from "~/lib/api/employees";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass, selectClass } from "~/components/ui/FormModal";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatDate } from "~/lib/utils";
import type { InternalRequisition } from "~/types";

export function Requisitions() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InternalRequisition | null>(null);
  const [form, setForm] = useState({ date: "", department: "", status: "PENDING", notes: "", warehouseId: "", requestedById: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["requisitions"], queryFn: requisitionsApi.list });
  const { data: warehouses = [] } = useQuery({ queryKey: ["warehouses"], queryFn: warehousesApi.list });
  const { data: employees = [] } = useQuery({ queryKey: ["employees"], queryFn: employeesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<InternalRequisition>) =>
      editing ? requisitionsApi.update(editing.id, payload) : requisitionsApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["requisitions"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => requisitionsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requisitions"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ date: new Date().toISOString().split("T")[0], department: "", status: "PENDING", notes: "", warehouseId: "", requestedById: "" }); setModalOpen(true); };
  const openEdit = (r: InternalRequisition) => { setEditing(r); setForm({ date: r.date, department: r.department || "", status: r.status, notes: r.notes || "", warehouseId: r.warehouse?.id?.toString() || "", requestedById: r.requestedBy?.id?.toString() || "" }); setModalOpen(true); };

  const columns: Column<InternalRequisition>[] = [
    { key: "reqNumber", label: "REQ #", render: (r) => <span className="font-mono text-xs font-medium">{r.reqNumber || `REQ-${r.id}`}</span> },
    { key: "date", label: "Date", render: (r) => formatDate(r.date) },
    { key: "department", label: "Department" },
    { key: "warehouse", label: "Warehouse", render: (r) => r.warehouse?.name || "—" },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "actions", label: "", render: (r) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(r.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Requisition" title="Internal Requisitions" subtitle="Manage internal stock requests by department" emptyMessage="No requisitions yet." />
      <FormModal title={editing ? "Edit Requisition" : "New Requisition"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ date: form.date, department: form.department || undefined, status: form.status as InternalRequisition["status"], notes: form.notes || undefined, warehouse: form.warehouseId ? { id: parseInt(form.warehouseId) } as never : undefined, requestedBy: form.requestedById ? { id: parseInt(form.requestedById) } as never : undefined }); }} isSubmitting={saveMutation.isPending}>
        <FormField label="Date" required><input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
        <FormField label="Requested By" required><select className={selectClass} value={form.requestedById} onChange={(e) => setForm({ ...form, requestedById: e.target.value })} required><option value="">Select employee...</option>{employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.name} {emp.surname}</option>)}</select></FormField>
        <FormField label="Department"><input className={inputClass} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. Marketing, IT, Operations" /></FormField>
        <FormField label="Warehouse"><select className={selectClass} value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}><option value="">Select...</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></FormField>
        <FormField label="Status"><select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="ISSUED">Issued</option><option value="REJECTED">Rejected</option></select></FormField>
        <FormField label="Notes"><input className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
      </FormModal>
    </>
  );
}
