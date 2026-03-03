import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "~/lib/api/customers";
import { DataTable, type Column } from "~/components/ui/DataTable";
import { FormModal, FormField, inputClass } from "~/components/ui/FormModal";
import type { Customer } from "~/types";
import { formatCurrency } from "~/lib/utils";

export function Customers() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", contactPerson: "", vatNumber: "", creditLimit: "" });

  const { data = [], isLoading } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Customer>) => customersApi.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["customers"] }); closeModal(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Customer> }) => customersApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["customers"] }); closeModal(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => customersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] }),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", email: "", phone: "", contactPerson: "", vatNumber: "", creditLimit: "" });
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      name: c.name || "",
      email: c.email || "",
      phone: c.phone || "",
      contactPerson: c.contactPerson || "",
      vatNumber: c.vatNumber || "",
      creditLimit: c.creditLimit?.toString() || "",
    });
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditing(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<Customer> = {
      name: form.name,
      email: form.email || undefined,
      phone: form.phone || undefined,
      contactPerson: form.contactPerson || undefined,
      vatNumber: form.vatNumber || undefined,
      creditLimit: form.creditLimit ? parseFloat(form.creditLimit) : undefined,
    };
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const columns: Column<Customer>[] = [
    { key: "name", label: "Name", render: (c) => <span className="font-medium">{c.name}</span> },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "contactPerson", label: "Contact Person" },
    { key: "creditLimit", label: "Credit Limit", render: (c) => formatCurrency(c.creditLimit), className: "text-right" },
    { key: "currentBalance", label: "Balance", render: (c) => formatCurrency(c.currentBalance), className: "text-right" },
    {
      key: "actions", label: "", render: (c) => (
        <div className="flex gap-2 justify-end">
          <button onClick={(e) => { e.stopPropagation(); openEdit(c); }} className="text-xs text-blue-600 hover:underline">Edit</button>
          <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete this customer?")) deleteMutation.mutate(c.id); }} className="text-xs text-red-600 hover:underline">Delete</button>
        </div>
      ), className: "text-right w-24",
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        onAdd={openCreate}
        addLabel="New Customer"
        searchField="name"
        searchPlaceholder="Search customers..."
        emptyMessage="No customers yet. Click 'New Customer' to add one."
        title="Customers"
        subtitle="Manage your customer records"
      />

      <FormModal
        title={editing ? "Edit Customer" : "New Customer"}
        isOpen={modalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      >
        <FormField label="Name" required>
          <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Email">
            <input className={inputClass} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </FormField>
          <FormField label="Phone">
            <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </FormField>
        </div>
        <FormField label="Contact Person">
          <input className={inputClass} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="VAT Number">
            <input className={inputClass} value={form.vatNumber} onChange={(e) => setForm({ ...form, vatNumber: e.target.value })} />
          </FormField>
          <FormField label="Credit Limit">
            <input className={inputClass} type="number" step="0.01" value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: e.target.value })} />
          </FormField>
        </div>
      </FormModal>
    </>
  );
}
