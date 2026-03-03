import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Truck,
  Package,
  Warehouse,
  Receipt,
  FileText,
  ShoppingCart,
  ClipboardList,
  Factory,
  ArrowLeftRight,
  CreditCard,
  RotateCcw,
  FileSpreadsheet,
  ChevronDown,
  ChevronRight,
  Building2,
  Percent,
  BoxIcon,
  PackageCheck,
  Shield,
  UserCog,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { cn } from "~/lib/utils";
import { useAuth } from "~/lib/auth";

interface NavSection {
  title: string;
  items: NavItem[];
  requiredPermission?: string;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  requiredPermission?: string;
}

const navSections: NavSection[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", path: "/", icon: <LayoutDashboard size={18} />, requiredPermission: "DASHBOARD_VIEW" },
    ],
  },
  {
    title: "Master Data",
    items: [
      { label: "Customers", path: "/customers", icon: <Users size={18} />, requiredPermission: "CUSTOMERS_VIEW" },
      { label: "Suppliers", path: "/suppliers", icon: <Truck size={18} />, requiredPermission: "SUPPLIERS_VIEW" },
      { label: "Employees", path: "/employees", icon: <Building2 size={18} />, requiredPermission: "EMPLOYEES_VIEW" },
      { label: "Products", path: "/products", icon: <Package size={18} />, requiredPermission: "PRODUCTS_VIEW" },
      { label: "Warehouses", path: "/warehouses", icon: <Warehouse size={18} />, requiredPermission: "WAREHOUSES_VIEW" },
      { label: "Tax Rates", path: "/tax-rates", icon: <Percent size={18} />, requiredPermission: "TAX_RATES_VIEW" },
    ],
  },
  {
    title: "Purchasing & Stock",
    items: [
      { label: "Stock Levels", path: "/stock", icon: <BoxIcon size={18} />, requiredPermission: "STOCK_VIEW" },
      { label: "Purchase Orders", path: "/purchase-orders", icon: <ShoppingCart size={18} />, requiredPermission: "PURCHASE_ORDERS_VIEW" },
      { label: "Goods Received", path: "/grns", icon: <PackageCheck size={18} />, requiredPermission: "GRNS_VIEW" },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Quotations", path: "/quotations", icon: <FileText size={18} />, requiredPermission: "QUOTATIONS_VIEW" },
      { label: "Orders", path: "/orders", icon: <ClipboardList size={18} />, requiredPermission: "ORDERS_VIEW" },
      { label: "Deliveries", path: "/deliveries", icon: <Truck size={18} />, requiredPermission: "DELIVERIES_VIEW" },
      { label: "Invoices", path: "/invoices", icon: <Receipt size={18} />, requiredPermission: "INVOICES_VIEW" },
    ],
  },
  {
    title: "Production",
    items: [
      { label: "Bill of Materials", path: "/bom", icon: <FileSpreadsheet size={18} />, requiredPermission: "BOM_VIEW" },
      { label: "Production Orders", path: "/production-orders", icon: <Factory size={18} />, requiredPermission: "PRODUCTION_ORDERS_VIEW" },
    ],
  },
  {
    title: "Internal",
    items: [
      { label: "Requisitions", path: "/requisitions", icon: <ArrowLeftRight size={18} />, requiredPermission: "REQUISITIONS_VIEW" },
      { label: "Requisition Requests", path: "/requisition-requests", icon: <ClipboardList size={18} />, requiredPermission: "REQUISITIONS_REQUEST" },
    ],
  },
  {
    title: "Financial",
    items: [
      { label: "Payments", path: "/payments", icon: <CreditCard size={18} />, requiredPermission: "PAYMENTS_VIEW" },
      { label: "Returns", path: "/returns", icon: <RotateCcw size={18} />, requiredPermission: "RETURNS_VIEW" },
      { label: "Credit Notes", path: "/credit-notes", icon: <FileText size={18} />, requiredPermission: "CREDIT_NOTES_VIEW" },
    ],
  },
  {
    title: "Administration",
    requiredPermission: "ADMIN_USERS",
    items: [
      { label: "Users", path: "/admin/users", icon: <UserCog size={18} />, requiredPermission: "ADMIN_USERS" },
      { label: "Roles", path: "/admin/roles", icon: <Shield size={18} />, requiredPermission: "ADMIN_ROLES" },
    ],
  },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { fullName, logout, hasPermission } = useAuth();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleSection = (title: string) => {
    setCollapsed((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside className="w-64 h-screen bg-[var(--color-sidebar-bg)] text-white flex flex-col fixed left-0 top-0 z-30 overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-[var(--color-sage-green)] flex items-center justify-center font-bold text-sm">
            SA
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">Asset Manager</div>
            <div className="text-[10px] text-gray-400">Accounting System</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navSections.map((section) => {
          // Filter items by permission
          const visibleItems = section.items.filter(
            (item) => !item.requiredPermission || hasPermission(item.requiredPermission)
          );
          // Hide entire section if no visible items or section requires permission user lacks
          if (visibleItems.length === 0) return null;
          if (section.requiredPermission && !hasPermission(section.requiredPermission)) return null;

          const isCollapsed = collapsed[section.title];
          const isActive = visibleItems.some(
            (item) =>
              location.pathname === item.path ||
              (item.path !== "/" && location.pathname.startsWith(item.path))
          );

          return (
            <div key={section.title} className="mb-3">
              <button
                onClick={() => toggleSection(section.title)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-wider rounded",
                  isActive ? "text-[var(--color-sage-accent)]" : "text-gray-400 hover:text-gray-300"
                )}
              >
                {section.title}
                {isCollapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
              </button>

              {!isCollapsed && (
                <div className="mt-1 space-y-0.5">
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/"}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 px-3 py-2.5 text-[13px] rounded-md transition-colors",
                          isActive
                            ? "bg-[var(--color-sidebar-active)] text-white font-medium"
                            : "text-gray-300 hover:bg-[var(--color-sidebar-hover)] hover:text-white"
                        )
                      }
                    >
                      {item.icon}
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer with user info and logout */}
      <div className="px-4 py-3 border-t border-white/10 space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[var(--color-sage-green)] flex items-center justify-center text-white text-xs font-bold shrink-0">
            {(fullName || "U").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-gray-300 truncate">{fullName || "User"}</div>
            <div className="text-[10px] text-gray-500">Asset Management v1.0</div>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate("/login"); }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-300 hover:bg-white/10 hover:text-white transition"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
