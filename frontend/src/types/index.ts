// ============ ENUMS ============
export type ProductType = "SALES" | "PRODUCTION" | "INTERNAL";
export type PurchaseOrderStatus = "DRAFT" | "SENT" | "PARTIAL" | "RECEIVED" | "CANCELLED";
export type GrnStatus = "PENDING" | "INSPECTED" | "ACCEPTED" | "REJECTED";
export type QuotationStatus = "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "EXPIRED";
export type OrderStatus = "DRAFT" | "CONFIRMED" | "PARTIAL" | "FULFILLED" | "CANCELLED";
export type DeliveryStatus = "PENDING" | "DISPATCHED" | "DELIVERED" | "CANCELLED";
export type InvoiceStatus = "DRAFT" | "SENT" | "PARTIAL" | "PAID" | "OVERDUE" | "CANCELLED";
export type PaymentMethod = "EFT" | "CASH" | "CARD" | "CHEQUE";
export type PaymentStatus = "PENDING" | "CONFIRMED" | "REVERSED";
export type CreditNoteStatus = "DRAFT" | "ISSUED" | "APPLIED";
export type ReturnStatus = "PENDING" | "INSPECTED" | "ACCEPTED" | "REJECTED";
export type ProductionOrderStatus = "DRAFT" | "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type RequisitionStatus = "PENDING" | "APPROVED" | "ISSUED" | "REJECTED";
export type MovementType = "RECEIPT" | "DISPATCH" | "ADJUSTMENT" | "RETURN" | "TRANSFER" | "PRODUCTION_IN" | "PRODUCTION_OUT" | "INTERNAL_ISSUE";

// ============ ENTITIES ============
export interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  contactPerson?: string;
  vatNumber?: string;
  creditLimit?: number;
  currentBalance?: number;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Supplier {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  contactPerson?: string;
  vatNumber?: string;
  paymentTerms?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  idNumber?: string;
  department?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Address {
  id: number;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  province?: string;
  postalCode: string;
  country: string;
  addressType?: string;
  customer?: Customer;
  supplier?: Supplier;
  employee?: Employee;
}

export interface Warehouse {
  id: number;
  name: string;
  code: string;
  location?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaxRate {
  id: number;
  name: string;
  rate: number;
  code?: string;
  description?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  description?: string;
  productType: ProductType;
  unitOfMeasure?: string;
  costPrice?: number;
  active?: boolean;
  reorderLevel?: number;
  reorderQuantity?: number;
  category?: string;
  taxRate?: TaxRate;
  createdAt?: string;
  updatedAt?: string;
}

export interface Stock {
  id: number;
  product: Product;
  warehouse: Warehouse;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  lastStockTakeDate?: string;
  updatedAt?: string;
}

export interface StockMovement {
  id: number;
  movementType: MovementType;
  quantity: number;
  referenceType?: string;
  referenceId?: number;
  notes?: string;
  movementDate?: string;
  product?: Product;
  warehouse?: Warehouse;
}

export interface PurchaseOrder {
  id: number;
  poNumber?: string;
  date: string;
  expectedDeliveryDate?: string;
  amount?: number;
  vatAmount?: number;
  total?: number;
  status: PurchaseOrderStatus;
  notes?: string;
  supplier?: Supplier;
  employee?: Employee;
  warehouse?: Warehouse;
  details?: PurchaseOrderDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PurchaseOrderDetail {
  id: number;
  quantity: number;
  unitCost: number;
  discount?: number;
  taxAmount?: number;
  amount?: number;
  qtyReceived?: number;
  product?: Product;
  taxRate?: TaxRate;
}

export interface GoodsReceivedNote {
  id: number;
  grnNumber?: string;
  receivedDate: string;
  status: GrnStatus;
  notes?: string;
  purchaseOrder?: PurchaseOrder;
  supplier?: Supplier;
  warehouse?: Warehouse;
  employee?: Employee;
  details?: GrnDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface GrnDetail {
  id: number;
  quantityReceived: number;
  quantityRejected?: number;
  unitCost?: number;
  product?: Product;
  purchaseOrderDetail?: PurchaseOrderDetail;
}

export interface Quotation {
  id: number;
  quoteNumber?: string;
  date: string;
  expiryDate?: string;
  amount?: number;
  vatAmount?: number;
  total?: number;
  status: QuotationStatus;
  notes?: string;
  customer?: Customer;
  employee?: Employee;
  details?: QuotationDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface QuotationDetail {
  id: number;
  quantity: number;
  unitPrice: number;
  discount?: number;
  taxAmount?: number;
  amount?: number;
  product?: Product;
  taxRate?: TaxRate;
}

export interface Order {
  id: number;
  orderNumber?: string;
  date: string;
  amount?: number;
  vatAmount?: number;
  total?: number;
  status: OrderStatus;
  notes?: string;
  customer?: Customer;
  employee?: Employee;
  quotation?: Quotation;
  details?: OrderDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderDetail {
  id: number;
  quantity: number;
  unitPrice: number;
  discount?: number;
  taxAmount?: number;
  amount?: number;
  qtyDelivered?: number;
  product?: Product;
  taxRate?: TaxRate;
}

export interface Delivery {
  id: number;
  deliveryNumber?: string;
  date: string;
  deliveryDate?: string;
  status: DeliveryStatus;
  notes?: string;
  order?: Order;
  customer?: Customer;
  employee?: Employee;
  address?: Address;
  warehouse?: Warehouse;
  details?: DeliveryDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DeliveryDetail {
  id: number;
  quantity: number;
  product?: Product;
  orderDetail?: OrderDetail;
}

export interface Invoice {
  id: number;
  invoiceNumber?: string;
  date: string;
  dueDate?: string;
  amount?: number;
  vatAmount?: number;
  total?: number;
  amountPaid?: number;
  balance?: number;
  status: InvoiceStatus;
  notes?: string;
  customer?: Customer;
  employee?: Employee;
  order?: Order;
  delivery?: Delivery;
  details?: InvoiceDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface InvoiceDetail {
  id: number;
  quantity: number;
  unitPrice: number;
  discount?: number;
  taxAmount?: number;
  amount?: number;
  product?: Product;
  taxRate?: TaxRate;
}

export interface Payment {
  id: number;
  paymentNumber?: string;
  paymentDate: string;
  amount: number;
  paymentMethod: PaymentMethod;
  reference?: string;
  status: PaymentStatus;
  notes?: string;
  invoice?: Invoice;
  customer?: Customer;
  employee?: Employee;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreditNote {
  id: number;
  cnNumber?: string;
  date: string;
  amount: number;
  reason?: string;
  status: CreditNoteStatus;
  invoice?: Invoice;
  customer?: Customer;
  returnOrder?: Return;
  employee?: Employee;
  createdAt?: string;
  updatedAt?: string;
}

export interface Return {
  id: number;
  returnNumber?: string;
  date: string;
  status: ReturnStatus;
  reason?: string;
  notes?: string;
  invoice?: Invoice;
  customer?: Customer;
  employee?: Employee;
  warehouse?: Warehouse;
  details?: ReturnDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ReturnDetail {
  id: number;
  quantity: number;
  unitPrice?: number;
  amount?: number;
  reason?: string;
  product?: Product;
}

export interface BillOfMaterials {
  id: number;
  productionProduct?: Product;
  componentProduct?: Product;
  quantityRequired: number;
  unitOfMeasure?: string;
  wasteFactorPct?: number;
  isActive?: boolean;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductionOrder {
  id: number;
  prodOrderNumber?: string;
  date: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
  actualStartDate?: string;
  actualEndDate?: string;
  quantityToProduce: number;
  quantityProduced?: number;
  status: ProductionOrderStatus;
  notes?: string;
  product?: Product;
  warehouse?: Warehouse;
  employee?: Employee;
  details?: ProductionOrderDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductionOrderDetail {
  id: number;
  componentProduct?: Product;
  billOfMaterials?: BillOfMaterials;
  quantityRequired: number;
  quantityUsed?: number;
  wasteQuantity?: number;
  unitCost?: number;
  amount?: number;
  notes?: string;
}

export interface InternalRequisition {
  id: number;
  reqNumber?: string;
  date: string;
  department?: string;
  status: RequisitionStatus;
  notes?: string;
  requestedBy?: Employee;
  approvedBy?: Employee;
  warehouse?: Warehouse;
  details?: InternalRequisitionDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface InternalRequisitionDetail {
  id: number;
  product?: Product;
  quantityRequested: number;
  quantityIssued?: number;
  notes?: string;
}

export interface EmpPosition {
  id: number;
  position: string;
  active?: boolean;
  startDate: string;
  endDate?: string;
  employee?: Employee;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmpSalary {
  id: number;
  salary?: number;
  startDate: string;
  endDate?: string;
  active?: boolean;
  employee?: Employee;
  createdAt?: string;
  updatedAt?: string;
}
