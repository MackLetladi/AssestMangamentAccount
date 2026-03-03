import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "~/lib/query-client";
import { AuthProvider, useAuth } from "~/lib/auth";
import { Layout } from "~/components/layout/Layout";
import { Login } from "~/pages/Login";
import { AccessDenied } from "~/pages/AccessDenied";
import { Dashboard } from "~/pages/Dashboard";
import { Customers } from "~/pages/Customers";
import { Suppliers } from "~/pages/Suppliers";
import { Employees } from "~/pages/Employees";
import { Products } from "~/pages/Products";
import { Warehouses } from "~/pages/Warehouses";
import { TaxRates } from "~/pages/TaxRates";
import { StockLevels } from "~/pages/StockLevels";
import { PurchaseOrders } from "~/pages/PurchaseOrders";
import { GoodsReceived } from "~/pages/GoodsReceived";
import { Quotations } from "~/pages/Quotations";
import { Orders } from "~/pages/Orders";
import { Deliveries } from "~/pages/Deliveries";
import { Invoices } from "~/pages/Invoices";
import { Payments } from "~/pages/Payments";
import { Returns } from "~/pages/Returns";
import { CreditNotes } from "~/pages/CreditNotes";
import { BillOfMaterials } from "~/pages/BillOfMaterials";
import { ProductionOrders } from "~/pages/ProductionOrders";
import { Requisitions } from "~/pages/Requisitions";
import { AdminUsers } from "~/pages/AdminUsers";
import { AdminRoles } from "~/pages/AdminRoles";
import { RequisitionRequests } from "~/pages/RequisitionRequests";
import type { ReactNode } from "react";

function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function Guard({ permission, children }: { permission: string; children: ReactNode }) {
  const { hasAnyPermission } = useAuth();
  if (!hasAnyPermission(permission)) return <AccessDenied />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isLoading ? null : isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<Guard permission="DASHBOARD_VIEW"><Dashboard /></Guard>} />
          <Route path="customers" element={<Guard permission="CUSTOMERS_VIEW"><Customers /></Guard>} />
          <Route path="suppliers" element={<Guard permission="SUPPLIERS_VIEW"><Suppliers /></Guard>} />
          <Route path="employees" element={<Guard permission="EMPLOYEES_VIEW"><Employees /></Guard>} />
          <Route path="products" element={<Guard permission="PRODUCTS_VIEW"><Products /></Guard>} />
          <Route path="warehouses" element={<Guard permission="WAREHOUSES_VIEW"><Warehouses /></Guard>} />
          <Route path="tax-rates" element={<Guard permission="TAX_RATES_VIEW"><TaxRates /></Guard>} />
          <Route path="stock" element={<Guard permission="STOCK_VIEW"><StockLevels /></Guard>} />
          <Route path="purchase-orders" element={<Guard permission="PURCHASE_ORDERS_VIEW"><PurchaseOrders /></Guard>} />
          <Route path="grns" element={<Guard permission="GRNS_VIEW"><GoodsReceived /></Guard>} />
          <Route path="quotations" element={<Guard permission="QUOTATIONS_VIEW"><Quotations /></Guard>} />
          <Route path="orders" element={<Guard permission="ORDERS_VIEW"><Orders /></Guard>} />
          <Route path="deliveries" element={<Guard permission="DELIVERIES_VIEW"><Deliveries /></Guard>} />
          <Route path="invoices" element={<Guard permission="INVOICES_VIEW"><Invoices /></Guard>} />
          <Route path="payments" element={<Guard permission="PAYMENTS_VIEW"><Payments /></Guard>} />
          <Route path="returns" element={<Guard permission="RETURNS_VIEW"><Returns /></Guard>} />
          <Route path="credit-notes" element={<Guard permission="CREDIT_NOTES_VIEW"><CreditNotes /></Guard>} />
          <Route path="bom" element={<Guard permission="BOM_VIEW"><BillOfMaterials /></Guard>} />
          <Route path="production-orders" element={<Guard permission="PRODUCTION_ORDERS_VIEW"><ProductionOrders /></Guard>} />
          <Route path="requisitions" element={<Guard permission="REQUISITIONS_VIEW"><Requisitions /></Guard>} />
          <Route path="requisition-requests" element={<Guard permission="REQUISITIONS_REQUEST"><RequisitionRequests /></Guard>} />
          <Route path="admin/users" element={<Guard permission="ADMIN_USERS"><AdminUsers /></Guard>} />
          <Route path="admin/roles" element={<Guard permission="ADMIN_ROLES"><AdminRoles /></Guard>} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
