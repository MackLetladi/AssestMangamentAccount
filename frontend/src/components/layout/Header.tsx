import { Search, Bell, User } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "~/lib/auth";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/customers": "Customers",
  "/suppliers": "Suppliers",
  "/employees": "Employees",
  "/products": "Products",
  "/warehouses": "Warehouses",
  "/tax-rates": "Tax Rates",
  "/stock": "Stock Levels",
  "/purchase-orders": "Purchase Orders",
  "/grns": "Goods Received Notes",
  "/quotations": "Quotations",
  "/orders": "Sales Orders",
  "/deliveries": "Deliveries",
  "/invoices": "Invoices",
  "/payments": "Payments",
  "/returns": "Returns",
  "/credit-notes": "Credit Notes",
  "/bom": "Bill of Materials",
  "/production-orders": "Production Orders",
  "/requisitions": "Internal Requisitions",
  "/requisition-requests": "Requisition Requests",
};

export function Header() {
  const location = useLocation();
  const { fullName } = useAuth();
  const pathBase = "/" + (location.pathname.split("/")[1] || "");
  const title = pageTitles[pathBase] || "Asset Management";

  return (
    <header className="h-14 bg-white border-b border-[var(--color-border)] flex items-center justify-between px-6 sticky top-0 z-20">
      <h1 className="text-lg font-semibold text-[var(--color-text-primary)] truncate">
        {title}
      </h1>

      <div className="flex items-center gap-2 shrink-0 ml-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-8 pr-3 py-1.5 text-sm border border-[var(--color-border)] rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-sage-green)]/30 focus:border-[var(--color-sage-green)] w-48"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-md hover:bg-gray-100 transition-colors">
          <Bell size={16} className="text-gray-500" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User */}
        <button className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-100 transition-colors">
          <div className="w-7 h-7 rounded-full bg-[var(--color-sage-green)] flex items-center justify-center text-white text-xs font-bold">
            {(fullName || "U").charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-medium text-gray-700">{fullName || "User"}</span>
        </button>
      </div>
    </header>
  );
}
