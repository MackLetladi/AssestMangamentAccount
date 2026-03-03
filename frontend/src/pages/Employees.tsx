import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { employeesApi } from "~/lib/api/employees";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass } from "~/components/ui/FormModal";
import type { Employee } from "~/types";

export function Employees() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", idNumber: "", department: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["employees"], queryFn: employeesApi.list });

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Employee>) =>
      editing ? employeesApi.update(editing.id, payload) : employeesApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["employees"] }); setModalOpen(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => employeesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["employees"] }),
  });

  const openCreate = () => { setEditing(null); setForm({ firstName: "", lastName: "", email: "", phone: "", idNumber: "", department: "" }); setModalOpen(true); };
  const openEdit = (e: Employee) => { setEditing(e); setForm({ firstName: e.firstName, lastName: e.lastName, email: e.email || "", phone: e.phone || "", idNumber: e.idNumber || "", department: e.department || "" }); setModalOpen(true); };

  const columns: Column<Employee>[] = [
    { key: "name", label: "Name", render: (e) => <span className="font-medium">{e.firstName} {e.lastName}</span> },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "department", label: "Department" },
    { key: "actions", label: "", render: (e) => (
      <div className="flex gap-2 justify-end">
        <button onClick={(ev) => { ev.stopPropagation(); openEdit(e); }} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={(ev) => { ev.stopPropagation(); if (confirm("Delete?")) deleteMutation.mutate(e.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
      </div>
    ), className: "text-right w-24" },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} onAdd={openCreate} addLabel="New Employee" searchField="firstName" searchPlaceholder="Search employees..." title="Employees" subtitle="Manage employee records" emptyMessage="No employees yet." />
      <FormModal title={editing ? "Edit Employee" : "New Employee"} isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ firstName: form.firstName, lastName: form.lastName, email: form.email || undefined, phone: form.phone || undefined, idNumber: form.idNumber || undefined, department: form.department || undefined }); }} isSubmitting={saveMutation.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="First Name" required><input className={inputClass} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></FormField>
          <FormField label="Last Name" required><input className={inputClass} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></FormField>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Email"><input className={inputClass} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></FormField>
          <FormField label="Phone"><input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></FormField>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="ID Number"><input className={inputClass} value={form.idNumber} onChange={(e) => setForm({ ...form, idNumber: e.target.value })} /></FormField>
          <FormField label="Department"><input className={inputClass} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></FormField>
        </div>
      </FormModal>
    </>
  );
}
