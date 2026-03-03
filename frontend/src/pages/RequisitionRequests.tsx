import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requisitionsApi } from "~/lib/api/requisitions";
import { warehousesApi } from "~/lib/api/warehouses";
import { productsApi } from "~/lib/api/products";
import { useAuth } from "~/lib/auth";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatDate } from "~/lib/utils";
import type { InternalRequisition, Product } from "~/types";
import { Plus, Send, Trash2, Package } from "lucide-react";

interface RequestItem {
  productId: string;
  quantity: string;
  notes: string;
}

export function RequisitionRequests() {
  const qc = useQueryClient();
  const { fullName } = useAuth();

  const { data: requisitions = [], isLoading } = useQuery({ queryKey: ["requisitions"], queryFn: requisitionsApi.list });
  const { data: warehouses = [] } = useQuery({ queryKey: ["warehouses"], queryFn: warehousesApi.list });
  const { data: products = [] } = useQuery<Product[]>({ queryKey: ["products"], queryFn: productsApi.list });

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ department: "", warehouseId: "", notes: "" });
  const [items, setItems] = useState<RequestItem[]>([{ productId: "", quantity: "1", notes: "" }]);

  const createMutation = useMutation({
    mutationFn: (payload: Partial<InternalRequisition>) => requisitionsApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["requisitions"] });
      setShowForm(false);
      setForm({ department: "", warehouseId: "", notes: "" });
      setItems([{ productId: "", quantity: "1", notes: "" }]);
    },
  });

  const addItem = () => setItems([...items, { productId: "", quantity: "1", notes: "" }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: keyof RequestItem, value: string) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [field]: value };
    setItems(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const details = items
      .filter(item => item.productId)
      .map(item => ({
        product: { id: parseInt(item.productId) } as never,
        quantityRequested: parseInt(item.quantity) || 1,
        notes: item.notes || undefined,
      }));

    createMutation.mutate({
      date: new Date().toISOString().split("T")[0],
      department: form.department || undefined,
      status: "PENDING",
      notes: form.notes || undefined,
      warehouse: form.warehouseId ? { id: parseInt(form.warehouseId) } as never : undefined,
      details: details as never,
    });
  };

  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[var(--color-sage-green)] focus:border-transparent outline-none";
  const selectClass = inputClass;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Requisition Requests</h1>
          <p className="text-sm text-gray-500 mt-1">Submit stock requisition requests for your department</p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-[var(--color-sage-green)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition">
            <Plus size={16} />
            New Request
          </button>
        )}
      </div>

      {/* New Request Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-base font-semibold text-gray-900">New Requisition Request</h2>
            <p className="text-xs text-gray-500 mt-0.5">Submitted by: {fullName}</p>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Request details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                <input className={inputClass} value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} placeholder="e.g. Marketing, IT, Operations" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination Warehouse</label>
                <select className={selectClass} value={form.warehouseId} onChange={e => setForm({ ...form, warehouseId: e.target.value })}>
                  <option value="">Select warehouse...</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <input className={inputClass} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Reason for request..." />
              </div>
            </div>

            {/* Items */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Requested Items *</label>
                <button type="button" onClick={addItem} className="flex items-center gap-1 text-xs text-[var(--color-sage-green)] hover:underline font-medium">
                  <Plus size={14} /> Add Item
                </button>
              </div>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-4 py-2 font-medium text-gray-600">Product</th>
                      <th className="text-left px-4 py-2 font-medium text-gray-600 w-28">Qty</th>
                      <th className="text-left px-4 py-2 font-medium text-gray-600">Notes</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {items.map((item, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2">
                          <select className={selectClass} value={item.productId} onChange={e => updateItem(i, "productId", e.target.value)} required>
                            <option value="">Select product...</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-2">
                          <input type="number" min="1" className={inputClass} value={item.quantity} onChange={e => updateItem(i, "quantity", e.target.value)} required />
                        </td>
                        <td className="px-4 py-2">
                          <input className={inputClass} value={item.notes} onChange={e => updateItem(i, "notes", e.target.value)} placeholder="Optional..." />
                        </td>
                        <td className="px-2 py-2">
                          {items.length > 1 && (
                            <button type="button" onClick={() => removeItem(i)} className="p-1 text-red-400 hover:text-red-600">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button type="button" onClick={() => { setShowForm(false); setItems([{ productId: "", quantity: "1", notes: "" }]); }} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button type="submit" disabled={createMutation.isPending} className="flex items-center gap-2 px-5 py-2 text-sm bg-[var(--color-sage-green)] text-white rounded-lg hover:opacity-90 disabled:opacity-50 font-medium">
                <Send size={14} />
                {createMutation.isPending ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* My Requests Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">My Requests</h2>
        </div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">REQ #</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Department</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Warehouse</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Items</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requisitions.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs font-medium">{r.reqNumber || `REQ-${r.id}`}</td>
                  <td className="px-4 py-3">{formatDate(r.date)}</td>
                  <td className="px-4 py-3">{r.department || "—"}</td>
                  <td className="px-4 py-3">{r.warehouse?.name || "—"}</td>
                  <td className="px-4 py-3">
                    {r.details && r.details.length > 0 ? (
                      <div className="flex items-center gap-1 text-xs text-gray-600">
                        <Package size={12} />
                        {r.details.length} item{r.details.length !== 1 ? "s" : ""}
                      </div>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-[200px] truncate">{r.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!isLoading && requisitions.length === 0 && (
          <div className="p-8 text-center text-gray-400">No requisition requests yet. Click "New Request" to submit one.</div>
        )}
      </div>
    </div>
  );
}
