import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Package,
  ShoppingCart,
  ClipboardList,
  Receipt,
  BoxIcon,
  Factory,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { KpiCard } from "~/components/ui/KpiCard";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "~/lib/utils";
import { customersApi } from "~/lib/api/customers";
import { suppliersApi } from "~/lib/api/suppliers";
import { productsApi } from "~/lib/api/products";
import { purchaseOrdersApi } from "~/lib/api/purchase-orders";
import { quotationsApi } from "~/lib/api/quotations";
import { ordersApi } from "~/lib/api/orders";
import { invoicesApi } from "~/lib/api/invoices";
import { paymentsApi } from "~/lib/api/payments";
import { stockApi } from "~/lib/api/stock";
import { productionOrdersApi } from "~/lib/api/production-orders";
import type { Invoice, PurchaseOrder, Quotation, Order } from "~/types";

export function Dashboard() {
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: customersApi.list });
  const { data: suppliers = [] } = useQuery({ queryKey: ["suppliers"], queryFn: suppliersApi.list });
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: productsApi.list });
  const { data: purchaseOrders = [] } = useQuery({ queryKey: ["purchase-orders"], queryFn: purchaseOrdersApi.list });
  const { data: quotations = [] } = useQuery({ queryKey: ["quotations"], queryFn: quotationsApi.list });
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: ordersApi.list });
  const { data: invoices = [] } = useQuery({ queryKey: ["invoices"], queryFn: invoicesApi.list });
  const { data: payments = [] } = useQuery({ queryKey: ["payments"], queryFn: paymentsApi.list });
  const { data: stockLevels = [] } = useQuery({ queryKey: ["stock"], queryFn: stockApi.list });
  const { data: productionOrders = [] } = useQuery({ queryKey: ["production-orders"], queryFn: productionOrdersApi.list });

  const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const outstandingInvoices = invoices.filter((i: Invoice) => i.status === "SENT" || i.status === "OVERDUE" || i.status === "PARTIAL");
  const outstandingAmount = outstandingInvoices.reduce((sum: number, i: Invoice) => sum + (i.balance ?? i.total ?? 0), 0);
  const lowStockItems = stockLevels.filter((s) => s.quantityAvailable <= (s.product?.reorderLevel ?? 0));
  const activeOrders = orders.filter((o: Order) => o.status === "CONFIRMED" || o.status === "PARTIAL");
  const pendingQuotes = quotations.filter((q: Quotation) => q.status === "SENT" || q.status === "DRAFT");
  const openPOs = purchaseOrders.filter((po: PurchaseOrder) => po.status === "SENT" || po.status === "PARTIAL");
  const activeProduction = productionOrders.filter((p) => p.status === "IN_PROGRESS" || p.status === "PLANNED");

  const recentInvoices = [...invoices].sort((a, b) =>
    new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime()
  ).slice(0, 5);

  const recentOrders = [...orders].sort((a, b) =>
    new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime()
  ).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Cards — 4 columns */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          subtitle={`${payments.length} payments received`}
          icon={<TrendingUp size={18} />}
          color="green"
        />
        <KpiCard
          title="Outstanding"
          value={formatCurrency(outstandingAmount)}
          subtitle={`${outstandingInvoices.length} unpaid invoices`}
          icon={<Receipt size={18} />}
          color="orange"
        />
        <KpiCard
          title="Active Orders"
          value={activeOrders.length}
          subtitle={`${pendingQuotes.length} pending quotes`}
          icon={<ClipboardList size={18} />}
          color="blue"
        />
        <KpiCard
          title="Low Stock Alerts"
          value={lowStockItems.length}
          subtitle={`of ${stockLevels.length} tracked items`}
          icon={<AlertTriangle size={18} />}
          color={lowStockItems.length > 0 ? "red" : "green"}
        />
      </div>

      {/* Secondary KPI Cards — 4 columns */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Customers" value={customers.length} subtitle={`${suppliers.length} suppliers`} icon={<Users size={16} />} color="blue" />
        <KpiCard title="Products" value={products.length} subtitle="across all categories" icon={<Package size={16} />} color="teal" />
        <KpiCard title="Open POs" value={openPOs.length} subtitle={`${purchaseOrders.length} total`} icon={<ShoppingCart size={16} />} color="orange" />
        <KpiCard title="Production" value={activeProduction.length} subtitle={`${productionOrders.length} total`} icon={<Factory size={16} />} color="purple" />
      </div>

      {/* Sales Pipeline */}
      <div className="bg-white rounded-lg border border-[var(--color-border)] shadow-sm p-5">
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4">Sales Pipeline</h3>
        <div className="grid grid-cols-5 gap-3">
          {[
            { label: "Draft Quotes", count: quotations.filter((q: Quotation) => q.status === "DRAFT").length, bg: "bg-gray-500" },
            { label: "Sent Quotes", count: quotations.filter((q: Quotation) => q.status === "SENT").length, bg: "bg-blue-500" },
            { label: "Active Orders", count: activeOrders.length, bg: "bg-amber-500" },
            { label: "Invoiced", count: invoices.filter((i: Invoice) => i.status === "SENT").length, bg: "bg-indigo-500" },
            { label: "Paid", count: invoices.filter((i: Invoice) => i.status === "PAID").length, bg: "bg-emerald-500" },
          ].map((stage) => (
            <div key={stage.label} className={`${stage.bg} text-white rounded-lg p-4 text-center`}>
              <div className="text-2xl font-bold">{stage.count}</div>
              <div className="text-[11px] mt-1 opacity-90 font-medium">{stage.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity — side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Invoices */}
        <div className="bg-white rounded-lg border border-[var(--color-border)] shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--color-border)]">
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Recent Invoices</h3>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            {recentInvoices.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-gray-400">No invoices yet</div>
            ) : (
              recentInvoices.map((inv) => (
                <div key={inv.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50">
                  <div className="min-w-0 flex-1 mr-3">
                    <div className="text-sm font-medium truncate">{inv.invoiceNumber || `INV-${inv.id}`}</div>
                    <div className="text-xs text-gray-500 truncate">{inv.customer?.name || "—"} · {formatDate(inv.date)}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={inv.status} />
                    <span className="text-sm font-semibold whitespace-nowrap">{formatCurrency(inv.total)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-lg border border-[var(--color-border)] shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--color-border)]">
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Recent Orders</h3>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            {recentOrders.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-gray-400">No orders yet</div>
            ) : (
              recentOrders.map((ord) => (
                <div key={ord.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50">
                  <div className="min-w-0 flex-1 mr-3">
                    <div className="text-sm font-medium truncate">{ord.orderNumber || `ORD-${ord.id}`}</div>
                    <div className="text-xs text-gray-500 truncate">{ord.customer?.name || "—"} · {formatDate(ord.date)}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={ord.status} />
                    <span className="text-sm font-semibold whitespace-nowrap">{formatCurrency(ord.total)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Stock Overview */}
      <div className="bg-white rounded-lg border border-[var(--color-border)] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Stock Overview</h3>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <BoxIcon size={14} />
            <span>{stockLevels.length} items tracked</span>
          </div>
        </div>
        {lowStockItems.length > 0 ? (
          <div className="divide-y divide-[var(--color-border)]">
            {lowStockItems.slice(0, 5).map((s) => (
              <div key={s.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50">
                <div className="min-w-0 flex-1 mr-3">
                  <div className="text-sm font-medium truncate">{s.product?.name || "Unknown"}</div>
                  <div className="text-xs text-gray-500 truncate">{s.warehouse?.name || "—"} · SKU: {s.product?.sku || "—"}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-semibold text-red-600">{s.quantityAvailable} available</div>
                  <div className="text-xs text-gray-500">Reorder at {s.product?.reorderLevel ?? "—"}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-8 text-center text-sm text-gray-400">
            {stockLevels.length === 0 ? "No stock records yet" : "All stock levels are healthy"}
          </div>
        )}
      </div>
    </div>
  );
}
