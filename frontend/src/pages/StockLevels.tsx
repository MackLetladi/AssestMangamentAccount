import { useQuery } from "@tanstack/react-query";
import { stockApi } from "~/lib/api/stock";
import { DataTable, type Column } from "~/components/ui/DataTable";
import type { Stock } from "~/types";
import { cn } from "~/lib/utils";

export function StockLevels() {
  const { data = [], isLoading } = useQuery({ queryKey: ["stock"], queryFn: stockApi.list });

  const columns: Column<Stock>[] = [
    { key: "product", label: "Product", render: (s) => (
      <div>
        <div className="font-medium">{s.product?.name || "—"}</div>
        <div className="text-xs text-gray-500">SKU: {s.product?.sku || "—"}</div>
      </div>
    )},
    { key: "warehouse", label: "Warehouse", render: (s) => s.warehouse?.name || "—" },
    { key: "type", label: "Type", render: (s) => (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
        {s.product?.productType || "—"}
      </span>
    )},
    { key: "quantityOnHand", label: "On Hand", className: "text-right", render: (s) => <span className="font-semibold">{s.quantityOnHand}</span> },
    { key: "quantityReserved", label: "Reserved", className: "text-right", render: (s) => s.quantityReserved || 0 },
    { key: "quantityAvailable", label: "Available", className: "text-right", render: (s) => {
      const isLow = s.quantityAvailable <= (s.product?.reorderLevel ?? 0);
      return <span className={cn("font-semibold", isLow ? "text-red-600" : "text-green-600")}>{s.quantityAvailable}</span>;
    }},
    { key: "reorder", label: "Reorder At", className: "text-right", render: (s) => s.product?.reorderLevel ?? "—" },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      isLoading={isLoading}
      searchField="product"
      searchPlaceholder="Search stock..."
      title="Stock Levels"
      subtitle="Current inventory across all warehouses"
      emptyMessage="No stock records yet. Stock is created when goods are received."
    />
  );
}
