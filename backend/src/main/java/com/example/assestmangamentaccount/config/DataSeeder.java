package com.example.assestmangamentaccount.config;

import com.example.assestmangamentaccount.enums.*;
import com.example.assestmangamentaccount.model.*;
import com.example.assestmangamentaccount.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final EmployeeRepository employeeRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;
    private final TaxRateRepository taxRateRepository;
    private final StockRepository stockRepository;
    private final QuotationRepository quotationRepository;
    private final OrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final DeliveryRepository deliveryRepository;
    private final GoodsReceivedNoteRepository goodsReceivedNoteRepository;
    private final ProductionOrderRepository productionOrderRepository;
    private final BillOfMaterialsRepository billOfMaterialsRepository;
    private final InternalRequisitionRepository internalRequisitionRepository;
    private final CreditNoteRepository creditNoteRepository;
    private final ItemSalesRepository itemSalesRepository;
    private final PermissionRepository permissionRepository;
    private final RoleRepository roleRepository;
    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    private final Random rng = new Random(42);

    @Override
    @Transactional
    public void run(String... args) {
        if (customerRepository.count() > 0) {
            log.info("Database already seeded — skipping.");
            return;
        }
        log.info("Seeding demo data...");

        List<TaxRate> taxRates = seedTaxRates();
        List<Employee> employees = seedEmployees();
        List<Customer> customers = seedCustomers();
        List<Supplier> suppliers = seedSuppliers();
        List<Warehouse> warehouses = seedWarehouses();
        List<Product> products = seedProducts(taxRates);
        List<Stock> stocks = seedStock(products, warehouses);
        List<Quotation> quotations = seedQuotations(customers, employees, products, taxRates);
        List<Order> orders = seedOrders(customers, employees, products, taxRates, quotations);
        List<Delivery> deliveries = seedDeliveries(customers, employees, orders, products, taxRates);
        List<Invoice> invoices = seedInvoices(customers, employees, products, taxRates, deliveries);
        List<Payment> payments = seedPayments(invoices, customers, employees);
        List<PurchaseOrder> purchaseOrders = seedPurchaseOrders(suppliers, employees, warehouses, products, taxRates);
        seedGRNs(purchaseOrders, suppliers, employees, warehouses, products);
        seedProductionOrders(products, warehouses, employees);
        seedBOMs(products);
        seedRequisitions(employees, warehouses, products);
        seedCreditNotes(invoices, customers, employees);
        seedSecurity();

        log.info("Seeding complete! Created {} customers, {} suppliers, {} products, {} orders, {} invoices, {} payments.",
                customers.size(), suppliers.size(), products.size(), orders.size(), invoices.size(), payments.size());
    }

    // ─── Tax Rates ──────────────────────────────────────────────────────
    private List<TaxRate> seedTaxRates() {
        List<TaxRate> list = new ArrayList<>();
        list.add(taxRateRepository.save(TaxRate.builder().taxCode("VAT15").description("Standard VAT 15%").rate(bd("15.00")).effectiveFrom(LocalDate.of(2018, 4, 1)).isActive(true).build()));
        list.add(taxRateRepository.save(TaxRate.builder().taxCode("VAT0").description("Zero-Rated").rate(BigDecimal.ZERO).effectiveFrom(LocalDate.of(2018, 4, 1)).isActive(true).build()));
        list.add(taxRateRepository.save(TaxRate.builder().taxCode("EXEMPT").description("VAT Exempt").rate(BigDecimal.ZERO).effectiveFrom(LocalDate.of(2018, 4, 1)).isActive(true).build()));
        return list;
    }

    // ─── Employees ──────────────────────────────────────────────────────
    private List<Employee> seedEmployees() {
        String[][] data = {
                {"John", "Smith", "8501015800085"}, {"Sarah", "Johnson", "9002024800087"},
                {"Michael", "Williams", "8803035800089"}, {"Lisa", "Brown", "9104046800081"},
                {"David", "Jones", "8605057800083"}, {"Emma", "Davis", "9206068800085"},
                {"James", "Wilson", "8407079800087"}, {"Anna", "Taylor", "9308080800089"},
                {"Robert", "Anderson", "8709091800081"}, {"Helen", "Thomas", "9010102800083"},
                {"Peter", "Jackson", "8511113800085"}, {"Jane", "White", "9112124800087"},
        };
        List<Employee> list = new ArrayList<>();
        for (int i = 0; i < data.length; i++) {
            list.add(employeeRepository.save(Employee.builder()
                    .name(data[i][0]).surname(data[i][1]).idNumber(data[i][2])
                    .employmentDate(LocalDate.of(2020, 1, 1).plusMonths(i * 2))
                    .phoneNumber("07" + (10000000 + rng.nextInt(89999999)))
                    .email(data[i][0].toLowerCase() + "." + data[i][1].toLowerCase() + "@company.co.za")
                    .active(true).build()));
        }
        return list;
    }

    // ─── Customers ──────────────────────────────────────────────────────
    private List<Customer> seedCustomers() {
        String[] names = {
                "Acme Trading", "Bright Solutions", "Cape Merchants", "Delta Supplies",
                "Eagle Electronics", "Falcon Industries", "Green Earth Co", "Horizon Group",
                "Ivory Imports", "Jade Manufacturing", "Kingfisher Ltd", "Lion Logistics",
                "Metro Hardware", "Neptune Foods", "Omega Services", "Prime Packaging",
                "Quest Chemicals", "River Mining", "Stellar Tech", "Titan Construction",
        };
        List<Customer> list = new ArrayList<>();
        for (int i = 0; i < names.length; i++) {
            list.add(customerRepository.save(Customer.builder()
                    .name(names[i])
                    .contactPerson("Contact " + (i + 1))
                    .type(i % 2 == 0 ? "Company" : "Individual")
                    .regNumber("2020/" + String.format("%06d", 100000 + i) + "/07")
                    .vatNumber("4" + String.format("%09d", 100000000L + i))
                    .creditLimit(bd(String.valueOf(50000 + rng.nextInt(200000))))
                    .paymentTerms(pick(new Integer[]{7, 14, 30, 60}))
                    .phoneNumber1("01" + (10000000 + rng.nextInt(89999999)))
                    .addressEmail(names[i].toLowerCase().replace(" ", "") + "@example.co.za")
                    .addressPhysical((10 + i) + " Main Road, Johannesburg, 2001")
                    .isActive(true).build()));
        }
        return list;
    }

    // ─── Suppliers ──────────────────────────────────────────────────────
    private List<Supplier> seedSuppliers() {
        String[] names = {
                "Alpha Materials", "Beta Plastics", "Century Steel", "Diamond Timber",
                "Excalibur Metals", "Frontier Chemicals", "Globe Packaging", "Harbour Parts",
                "Indus Components", "Jupiter Electronics",
        };
        List<Supplier> list = new ArrayList<>();
        for (int i = 0; i < names.length; i++) {
            list.add(supplierRepository.save(Supplier.builder()
                    .name(names[i])
                    .contactPerson("Supplier Contact " + (i + 1))
                    .type("Manufacturer")
                    .regNumber("2019/" + String.format("%06d", 200000 + i) + "/07")
                    .vatNumber("4" + String.format("%09d", 200000000L + i))
                    .paymentTerms(pick(new Integer[]{14, 30, 45, 60}))
                    .phoneNumber1("01" + (20000000 + rng.nextInt(79999999)))
                    .email(names[i].toLowerCase().replace(" ", "") + "@supply.co.za")
                    .isActive(true).build()));
        }
        return list;
    }

    // ─── Warehouses ─────────────────────────────────────────────────────
    private List<Warehouse> seedWarehouses() {
        String[][] data = {
                {"Main Warehouse", "WH-MAIN", "Johannesburg", "Gauteng"},
                {"Cape Town Depot", "WH-CPT", "Cape Town", "Western Cape"},
                {"Durban Store", "WH-DBN", "Durban", "KwaZulu-Natal"},
                {"Pretoria Depot", "WH-PTA", "Pretoria", "Gauteng"},
        };
        List<Warehouse> list = new ArrayList<>();
        for (String[] d : data) {
            list.add(warehouseRepository.save(Warehouse.builder()
                    .name(d[0]).code(d[1]).city(d[2]).province(d[3])
                    .addressLine1("123 Industrial Road").postalCode("0001").isActive(true).build()));
        }
        return list;
    }

    // ─── Products ───────────────────────────────────────────────────────
    private List<Product> seedProducts(List<TaxRate> taxRates) {
        String[][] salesProducts = {
                {"Widget A", "WGT-A001", "Widgets", "EA"}, {"Widget B", "WGT-B002", "Widgets", "EA"},
                {"Gadget Pro", "GDG-P003", "Gadgets", "EA"}, {"Gadget Mini", "GDG-M004", "Gadgets", "EA"},
                {"Steel Rod 10mm", "STL-R005", "Raw Materials", "M"}, {"Steel Plate 5mm", "STL-P006", "Raw Materials", "KG"},
                {"Copper Wire 2mm", "COP-W007", "Raw Materials", "M"}, {"PVC Pipe 50mm", "PVC-P008", "Fittings", "M"},
                {"Bolt M10x50", "BLT-M009", "Fasteners", "EA"}, {"Nut M10", "NUT-M010", "Fasteners", "EA"},
                {"Bearing 6205", "BRG-6011", "Bearings", "EA"}, {"O-Ring 25mm", "ORG-2012", "Seals", "EA"},
                {"Motor 1.5kW", "MTR-1013", "Motors", "EA"}, {"Pump Assembly", "PMP-A014", "Assemblies", "EA"},
                {"Circuit Board V2", "PCB-V015", "Electronics", "EA"}, {"LED Panel 600x600", "LED-P016", "Lighting", "EA"},
                {"Paint White 5L", "PNT-W017", "Coatings", "EA"}, {"Lubricant 20L", "LUB-2018", "Consumables", "EA"},
                {"Filter Element", "FLT-E019", "Consumables", "EA"}, {"Packaging Box Large", "PKG-L020", "Packaging", "EA"},
                {"Aluminium Sheet", "ALU-S021", "Raw Materials", "KG"}, {"Rubber Gasket", "RBR-G022", "Seals", "EA"},
                {"Transformer 220V", "TRF-2023", "Electronics", "EA"}, {"Conveyor Belt 1m", "CNV-B024", "Components", "M"},
                {"Safety Helmet", "SAF-H025", "PPE", "EA"},
        };
        List<Product> list = new ArrayList<>();
        TaxRate vat15 = taxRates.get(0);
        for (int i = 0; i < salesProducts.length; i++) {
            String[] p = salesProducts[i];
            BigDecimal cost = bd(String.valueOf(50 + rng.nextInt(2000)));
            BigDecimal sell = cost.multiply(bd("1.35")).setScale(2, RoundingMode.HALF_UP);
            ProductType type = i < 15 ? ProductType.SALES : (i < 20 ? ProductType.PRODUCTION : ProductType.INTERNAL);
            Product product = productRepository.save(Product.builder()
                    .name(p[0]).sku(p[1]).category(p[2]).unitOfMeasure(p[3])
                    .productType(type).costPrice(cost).isActive(true)
                    .description("Demo product: " + p[0]).build());
            if (type == ProductType.SALES) {
                itemSalesRepository.save(ItemSales.builder()
                        .product(product).sellingPrice(sell)
                        .minSellingPrice(cost.multiply(bd("1.1")).setScale(2, RoundingMode.HALF_UP))
                        .discount(BigDecimal.ZERO).isQuotable(true).build());
            }
            list.add(product);
        }
        return list;
    }

    // ─── Stock ──────────────────────────────────────────────────────────
    private List<Stock> seedStock(List<Product> products, List<Warehouse> warehouses) {
        List<Stock> list = new ArrayList<>();
        Warehouse main = warehouses.get(0);
        for (Product p : products) {
            int qty = 10 + rng.nextInt(500);
            int reorder = 5 + rng.nextInt(30);
            list.add(stockRepository.save(Stock.builder()
                    .product(p).warehouse(main)
                    .quantityOnHand(qty).quantityReserved(rng.nextInt(Math.max(1, qty / 10)))
                    .reorderLevel(reorder).reorderQuantity(reorder * 2)
                    .binLocation("R" + (1 + rng.nextInt(10)) + "-S" + (1 + rng.nextInt(5)))
                    .build()));
        }
        // a few items in second warehouse too
        for (int i = 0; i < 8 && i < products.size(); i++) {
            list.add(stockRepository.save(Stock.builder()
                    .product(products.get(i)).warehouse(warehouses.get(1))
                    .quantityOnHand(5 + rng.nextInt(100)).quantityReserved(0)
                    .reorderLevel(10).reorderQuantity(20)
                    .binLocation("A" + (1 + rng.nextInt(5)))
                    .build()));
        }
        return list;
    }

    // ─── Quotations ─────────────────────────────────────────────────────
    private List<Quotation> seedQuotations(List<Customer> customers, List<Employee> employees, List<Product> products, List<TaxRate> taxRates) {
        List<Quotation> list = new ArrayList<>();
        QuotationStatus[] statuses = {QuotationStatus.DRAFT, QuotationStatus.SENT, QuotationStatus.SENT, QuotationStatus.ACCEPTED, QuotationStatus.ACCEPTED, QuotationStatus.REJECTED, QuotationStatus.EXPIRED};
        TaxRate vat = taxRates.get(0);
        for (int i = 0; i < 15; i++) {
            Customer cust = pick(customers);
            Employee emp = pick(employees);
            LocalDate date = LocalDate.now().minusDays(rng.nextInt(90));
            Quotation q = Quotation.builder()
                    .quoNumber(String.format("QUO-%05d", i + 1))
                    .date(date).expiryDate(date.plusDays(30))
                    .customer(cust).employee(emp)
                    .status(pick(statuses))
                    .notes("Demo quotation " + (i + 1))
                    .build();
            // add 1-3 line items
            BigDecimal total = BigDecimal.ZERO;
            int lines = 1 + rng.nextInt(3);
            for (int j = 0; j < lines; j++) {
                Product prod = pick(products);
                int qty = 1 + rng.nextInt(20);
                BigDecimal price = prod.getCostPrice().multiply(bd("1.35")).setScale(2, RoundingMode.HALF_UP);
                BigDecimal lineAmt = price.multiply(bd(String.valueOf(qty)));
                BigDecimal tax = lineAmt.multiply(bd("0.15")).setScale(2, RoundingMode.HALF_UP);
                QuotationDetail d = QuotationDetail.builder()
                        .quotation(q).product(prod).taxRate(vat)
                        .quantity(qty).unitPrice(price).discount(BigDecimal.ZERO)
                        .taxAmount(tax).amount(lineAmt.add(tax))
                        .build();
                q.getDetails().add(d);
                total = total.add(lineAmt.add(tax));
            }
            BigDecimal amt = total.divide(bd("1.15"), 2, RoundingMode.HALF_UP);
            q.setAmount(amt);
            q.setVatAmount(total.subtract(amt));
            q.setTotal(total);
            list.add(quotationRepository.save(q));
        }
        return list;
    }

    // ─── Orders ─────────────────────────────────────────────────────────
    private List<Order> seedOrders(List<Customer> customers, List<Employee> employees, List<Product> products, List<TaxRate> taxRates, List<Quotation> quotations) {
        List<Order> list = new ArrayList<>();
        OrderStatus[] statuses = {OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.CONFIRMED, OrderStatus.PARTIAL, OrderStatus.FULFILLED, OrderStatus.FULFILLED, OrderStatus.CANCELLED};
        TaxRate vat = taxRates.get(0);
        for (int i = 0; i < 20; i++) {
            Customer cust = pick(customers);
            Employee emp = pick(employees);
            LocalDate date = LocalDate.now().minusDays(rng.nextInt(60));
            Order o = Order.builder()
                    .ordNumber(String.format("ORD-%05d", i + 1))
                    .date(date).expectedDeliveryDate(date.plusDays(7 + rng.nextInt(14)))
                    .customer(cust).employee(emp)
                    .status(pick(statuses))
                    .quotation(i < quotations.size() ? quotations.get(i) : null)
                    .notes("Demo order " + (i + 1))
                    .build();
            BigDecimal total = BigDecimal.ZERO;
            int lines = 1 + rng.nextInt(4);
            for (int j = 0; j < lines; j++) {
                Product prod = pick(products);
                int qty = 1 + rng.nextInt(30);
                BigDecimal price = prod.getCostPrice().multiply(bd("1.35")).setScale(2, RoundingMode.HALF_UP);
                BigDecimal lineAmt = price.multiply(bd(String.valueOf(qty)));
                BigDecimal tax = lineAmt.multiply(bd("0.15")).setScale(2, RoundingMode.HALF_UP);
                OrderDetail d = OrderDetail.builder()
                        .order(o).product(prod).taxRate(vat)
                        .quantityOrdered(qty).unitPrice(price).discount(BigDecimal.ZERO)
                        .taxAmount(tax).amount(lineAmt.add(tax))
                        .quantityDelivered(o.getStatus() == OrderStatus.FULFILLED ? qty : 0)
                        .build();
                o.getDetails().add(d);
                total = total.add(lineAmt.add(tax));
            }
            BigDecimal amt = total.divide(bd("1.15"), 2, RoundingMode.HALF_UP);
            o.setAmount(amt);
            o.setVatAmount(total.subtract(amt));
            o.setTotal(total);
            list.add(orderRepository.save(o));
        }
        return list;
    }

    // ─── Deliveries ─────────────────────────────────────────────────────
    private List<Delivery> seedDeliveries(List<Customer> customers, List<Employee> employees, List<Order> orders, List<Product> products, List<TaxRate> taxRates) {
        List<Delivery> list = new ArrayList<>();
        DeliveryStatus[] statuses = {DeliveryStatus.PENDING, DeliveryStatus.IN_TRANSIT, DeliveryStatus.DELIVERED, DeliveryStatus.DELIVERED};
        List<Order> fulfilled = orders.stream().filter(o -> o.getStatus() == OrderStatus.FULFILLED || o.getStatus() == OrderStatus.PARTIAL).toList();
        for (int i = 0; i < Math.min(12, fulfilled.size()); i++) {
            Order ord = fulfilled.get(i);
            Delivery del = Delivery.builder()
                    .delNumber(String.format("DEL-%05d", i + 1))
                    .deliveryDate(ord.getDate().plusDays(3 + rng.nextInt(7)))
                    .deliveryMethod(pick(new String[]{"Courier", "Own Fleet", "Collection"}))
                    .trackingNumber("TRK" + (100000 + rng.nextInt(899999)))
                    .customer(ord.getCustomer()).order(ord).driver(pick(employees))
                    .status(pick(statuses))
                    .build();
            for (OrderDetail od : ord.getDetails()) {
                BigDecimal lineAmt = od.getUnitPrice().multiply(bd(String.valueOf(od.getQuantityOrdered())));
                BigDecimal tax = lineAmt.multiply(bd("0.15")).setScale(2, RoundingMode.HALF_UP);
                del.getDetails().add(DeliveryDetail.builder()
                        .delivery(del).product(od.getProduct()).orderDetail(od)
                        .quantity(od.getQuantityOrdered())
                        .unitPrice(od.getUnitPrice()).discount(BigDecimal.ZERO)
                        .taxAmount(tax).amount(lineAmt.add(tax))
                        .build());
            }
            list.add(deliveryRepository.save(del));
        }
        return list;
    }

    // ─── Invoices ───────────────────────────────────────────────────────
    private List<Invoice> seedInvoices(List<Customer> customers, List<Employee> employees, List<Product> products, List<TaxRate> taxRates, List<Delivery> deliveries) {
        List<Invoice> list = new ArrayList<>();
        InvoiceStatus[] statuses = {InvoiceStatus.DRAFT, InvoiceStatus.SENT, InvoiceStatus.SENT, InvoiceStatus.PAID, InvoiceStatus.PAID, InvoiceStatus.PARTIAL, InvoiceStatus.OVERDUE};
        TaxRate vat = taxRates.get(0);
        for (int i = 0; i < 25; i++) {
            Customer cust = pick(customers);
            Employee emp = pick(employees);
            LocalDate date = LocalDate.now().minusDays(rng.nextInt(90));
            InvoiceStatus status = pick(statuses);
            Invoice inv = Invoice.builder()
                    .invNumber(String.format("INV-%05d", i + 1))
                    .date(date).dueDate(date.plusDays(30))
                    .customer(cust).employee(emp)
                    .delivery(i < deliveries.size() ? deliveries.get(i) : null)
                    .status(status).paymentTerms(30)
                    .notes("Demo invoice " + (i + 1))
                    .build();
            BigDecimal total = BigDecimal.ZERO;
            int lines = 1 + rng.nextInt(3);
            for (int j = 0; j < lines; j++) {
                Product prod = pick(products);
                int qty = 1 + rng.nextInt(15);
                BigDecimal price = prod.getCostPrice().multiply(bd("1.35")).setScale(2, RoundingMode.HALF_UP);
                BigDecimal lineAmt = price.multiply(bd(String.valueOf(qty)));
                BigDecimal tax = lineAmt.multiply(bd("0.15")).setScale(2, RoundingMode.HALF_UP);
                inv.getDetails().add(InvoiceDetail.builder()
                        .invoice(inv).product(prod).taxRate(vat).employee(emp)
                        .quantity(qty).unitPrice(price).discount(BigDecimal.ZERO)
                        .taxAmount(tax).amount(lineAmt.add(tax))
                        .build());
                total = total.add(lineAmt.add(tax));
            }
            BigDecimal amt = total.divide(bd("1.15"), 2, RoundingMode.HALF_UP);
            inv.setAmount(amt);
            inv.setVatAmount(total.subtract(amt));
            inv.setTotal(total);
            if (status == InvoiceStatus.PAID) {
                inv.setPaidAmount(total);
                inv.setBalance(BigDecimal.ZERO);
            } else if (status == InvoiceStatus.PARTIAL) {
                BigDecimal paid = total.multiply(bd("0.5")).setScale(2, RoundingMode.HALF_UP);
                inv.setPaidAmount(paid);
                inv.setBalance(total.subtract(paid));
            } else {
                inv.setPaidAmount(BigDecimal.ZERO);
                inv.setBalance(total);
            }
            list.add(invoiceRepository.save(inv));
        }
        return list;
    }

    // ─── Payments ───────────────────────────────────────────────────────
    private List<Payment> seedPayments(List<Invoice> invoices, List<Customer> customers, List<Employee> employees) {
        List<Payment> list = new ArrayList<>();
        PaymentMethod[] methods = PaymentMethod.values();
        int payNum = 1;
        for (Invoice inv : invoices) {
            if (inv.getStatus() == InvoiceStatus.PAID || inv.getStatus() == InvoiceStatus.PARTIAL) {
                list.add(paymentRepository.save(Payment.builder()
                        .paymentNumber(String.format("PAY-%05d", payNum++))
                        .paymentDate(inv.getDate().plusDays(5 + rng.nextInt(25)))
                        .amount(inv.getPaidAmount())
                        .paymentMethod(pick(methods))
                        .reference("REF-" + (10000 + rng.nextInt(89999)))
                        .status(PaymentStatus.CONFIRMED)
                        .invoice(inv).customer(inv.getCustomer()).employee(pick(employees))
                        .notes("Payment for " + inv.getInvNumber())
                        .build()));
            }
        }
        return list;
    }

    // ─── Purchase Orders ────────────────────────────────────────────────
    private List<PurchaseOrder> seedPurchaseOrders(List<Supplier> suppliers, List<Employee> employees, List<Warehouse> warehouses, List<Product> products, List<TaxRate> taxRates) {
        List<PurchaseOrder> list = new ArrayList<>();
        PurchaseOrderStatus[] statuses = {PurchaseOrderStatus.DRAFT, PurchaseOrderStatus.SENT, PurchaseOrderStatus.SENT, PurchaseOrderStatus.PARTIAL, PurchaseOrderStatus.RECEIVED, PurchaseOrderStatus.RECEIVED};
        TaxRate vat = taxRates.get(0);
        for (int i = 0; i < 15; i++) {
            Supplier sup = pick(suppliers);
            Employee emp = pick(employees);
            Warehouse wh = pick(warehouses);
            LocalDate date = LocalDate.now().minusDays(rng.nextInt(60));
            PurchaseOrder po = PurchaseOrder.builder()
                    .poNumber(String.format("PO-%05d", i + 1))
                    .date(date).expectedDeliveryDate(date.plusDays(10 + rng.nextInt(20)))
                    .supplier(sup).employee(emp).warehouse(wh)
                    .status(pick(statuses))
                    .notes("Demo PO " + (i + 1))
                    .build();
            BigDecimal total = BigDecimal.ZERO;
            int lines = 1 + rng.nextInt(3);
            for (int j = 0; j < lines; j++) {
                Product prod = pick(products);
                int qty = 10 + rng.nextInt(100);
                BigDecimal cost = prod.getCostPrice();
                BigDecimal lineAmt = cost.multiply(bd(String.valueOf(qty)));
                BigDecimal tax = lineAmt.multiply(bd("0.15")).setScale(2, RoundingMode.HALF_UP);
                int received = (po.getStatus() == PurchaseOrderStatus.RECEIVED) ? qty :
                        (po.getStatus() == PurchaseOrderStatus.PARTIAL) ? qty / 2 : 0;
                po.getDetails().add(PurchaseOrderDetail.builder()
                        .purchaseOrder(po).product(prod).taxRate(vat)
                        .quantity(qty).unitCost(cost).discount(BigDecimal.ZERO)
                        .taxAmount(tax).amount(lineAmt.add(tax))
                        .qtyReceived(received)
                        .build());
                total = total.add(lineAmt.add(tax));
            }
            BigDecimal amt = total.divide(bd("1.15"), 2, RoundingMode.HALF_UP);
            po.setAmount(amt);
            po.setVatAmount(total.subtract(amt));
            po.setTotal(total);
            list.add(purchaseOrderRepository.save(po));
        }
        return list;
    }

    // ─── GRNs ───────────────────────────────────────────────────────────
    private void seedGRNs(List<PurchaseOrder> purchaseOrders, List<Supplier> suppliers, List<Employee> employees, List<Warehouse> warehouses, List<Product> products) {
        GrnStatus[] statuses = {GrnStatus.PENDING, GrnStatus.INSPECTED, GrnStatus.ACCEPTED, GrnStatus.ACCEPTED};
        List<PurchaseOrder> received = purchaseOrders.stream().filter(po -> po.getStatus() == PurchaseOrderStatus.RECEIVED || po.getStatus() == PurchaseOrderStatus.PARTIAL).toList();
        for (int i = 0; i < Math.min(8, received.size()); i++) {
            PurchaseOrder po = received.get(i);
            GoodsReceivedNote grn = GoodsReceivedNote.builder()
                    .grnNumber(String.format("GRN-%05d", i + 1))
                    .receivedDate(po.getDate().plusDays(10 + rng.nextInt(10)))
                    .purchaseOrder(po).supplier(po.getSupplier())
                    .warehouse(po.getWarehouse()).employee(pick(employees))
                    .status(pick(statuses))
                    .notes("Received for " + po.getPoNumber())
                    .build();
            for (PurchaseOrderDetail pod : po.getDetails()) {
                grn.getDetails().add(GrnDetail.builder()
                        .goodsReceivedNote(grn).product(pod.getProduct())
                        .quantityReceived(pod.getQtyReceived())
                        .quantityRejected(0)
                        .unitCost(pod.getUnitCost())
                        .purchaseOrderDetail(pod)
                        .build());
            }
            goodsReceivedNoteRepository.save(grn);
        }
    }

    // ─── Production Orders ──────────────────────────────────────────────
    private void seedProductionOrders(List<Product> products, List<Warehouse> warehouses, List<Employee> employees) {
        ProductionOrderStatus[] statuses = {ProductionOrderStatus.DRAFT, ProductionOrderStatus.PLANNED, ProductionOrderStatus.IN_PROGRESS, ProductionOrderStatus.IN_PROGRESS, ProductionOrderStatus.COMPLETED};
        for (int i = 0; i < 10; i++) {
            Product prod = pick(products);
            LocalDate date = LocalDate.now().minusDays(rng.nextInt(30));
            int qty = 50 + rng.nextInt(200);
            ProductionOrderStatus status = pick(statuses);
            productionOrderRepository.save(ProductionOrder.builder()
                    .prodOrderNumber(String.format("PRD-%05d", i + 1))
                    .date(date).plannedStartDate(date.plusDays(2))
                    .plannedEndDate(date.plusDays(10))
                    .actualStartDate(status == ProductionOrderStatus.IN_PROGRESS || status == ProductionOrderStatus.COMPLETED ? date.plusDays(2) : null)
                    .actualEndDate(status == ProductionOrderStatus.COMPLETED ? date.plusDays(9) : null)
                    .product(prod).warehouse(pick(warehouses)).employee(pick(employees))
                    .quantityToProduce(qty)
                    .quantityProduced(status == ProductionOrderStatus.COMPLETED ? qty : (status == ProductionOrderStatus.IN_PROGRESS ? qty / 2 : 0))
                    .status(status)
                    .notes("Production batch " + (i + 1))
                    .build());
        }
    }

    // ─── Bill of Materials ──────────────────────────────────────────────
    private void seedBOMs(List<Product> products) {
        if (products.size() < 10) return;
        // make a few finished goods from components
        for (int i = 0; i < 5; i++) {
            Product finished = products.get(i);
            for (int j = 0; j < 2; j++) {
                Product component = products.get(5 + rng.nextInt(Math.min(10, products.size() - 5)));
                billOfMaterialsRepository.save(BillOfMaterials.builder()
                        .productionProduct(finished).componentProduct(component)
                        .quantityRequired(bd(String.valueOf(1 + rng.nextInt(5))))
                        .unitOfMeasure(component.getUnitOfMeasure())
                        .wasteFactorPct(bd("2.00"))
                        .isActive(true)
                        .notes(component.getName() + " for " + finished.getName())
                        .build());
            }
        }
    }

    // ─── Internal Requisitions ──────────────────────────────────────────
    private void seedRequisitions(List<Employee> employees, List<Warehouse> warehouses, List<Product> products) {
        RequisitionStatus[] statuses = {RequisitionStatus.PENDING, RequisitionStatus.APPROVED, RequisitionStatus.ISSUED, RequisitionStatus.REJECTED};
        String[] departments = {"Engineering", "Maintenance", "Production", "Quality", "Logistics"};
        for (int i = 0; i < 8; i++) {
            Employee requester = pick(employees);
            InternalRequisition req = InternalRequisition.builder()
                    .reqNumber(String.format("REQ-%05d", i + 1))
                    .date(LocalDate.now().minusDays(rng.nextInt(30)))
                    .department(pick(departments))
                    .requestedBy(requester)
                    .approvedBy(pick(employees))
                    .warehouse(pick(warehouses))
                    .status(pick(statuses))
                    .notes("Internal request " + (i + 1))
                    .build();
            int lines = 1 + rng.nextInt(3);
            for (int j = 0; j < lines; j++) {
                req.getDetails().add(InternalRequisitionDetail.builder()
                        .requisition(req).product(pick(products))
                        .quantityRequested(1 + rng.nextInt(20))
                        .quantityIssued(req.getStatus() == RequisitionStatus.ISSUED ? 1 + rng.nextInt(20) : 0)
                        .build());
            }
            internalRequisitionRepository.save(req);
        }
    }

    // ─── Credit Notes ───────────────────────────────────────────────────
    private void seedCreditNotes(List<Invoice> invoices, List<Customer> customers, List<Employee> employees) {
        CreditNoteStatus[] statuses = {CreditNoteStatus.DRAFT, CreditNoteStatus.ISSUED, CreditNoteStatus.APPLIED};
        for (int i = 0; i < 5; i++) {
            Invoice inv = pick(invoices);
            BigDecimal cnAmt = inv.getTotal().multiply(bd("0.1")).setScale(2, RoundingMode.HALF_UP);
            creditNoteRepository.save(CreditNote.builder()
                    .cnNumber(String.format("CN-%05d", i + 1))
                    .date(inv.getDate().plusDays(5 + rng.nextInt(15)))
                    .amount(cnAmt)
                    .reason("Damaged goods / discount adjustment")
                    .status(pick(statuses))
                    .invoice(inv).customer(inv.getCustomer()).employee(pick(employees))
                    .build());
        }
    }

    // ─── Security (Permissions, Roles, Admin User) ─────────────────────
    private void seedSecurity() {
        if (permissionRepository.count() > 0) return;

        // Define all permissions: module -> actions
        String[][] permDefs = {
            {"DASHBOARD", "DASHBOARD_VIEW", "View dashboard"},
            {"CUSTOMERS", "CUSTOMERS_VIEW", "View customers"},
            {"CUSTOMERS", "CUSTOMERS_CREATE", "Create customers"},
            {"CUSTOMERS", "CUSTOMERS_EDIT", "Edit customers"},
            {"CUSTOMERS", "CUSTOMERS_DELETE", "Delete customers"},
            {"SUPPLIERS", "SUPPLIERS_VIEW", "View suppliers"},
            {"SUPPLIERS", "SUPPLIERS_CREATE", "Create suppliers"},
            {"SUPPLIERS", "SUPPLIERS_EDIT", "Edit suppliers"},
            {"SUPPLIERS", "SUPPLIERS_DELETE", "Delete suppliers"},
            {"EMPLOYEES", "EMPLOYEES_VIEW", "View employees"},
            {"EMPLOYEES", "EMPLOYEES_CREATE", "Create employees"},
            {"EMPLOYEES", "EMPLOYEES_EDIT", "Edit employees"},
            {"EMPLOYEES", "EMPLOYEES_DELETE", "Delete employees"},
            {"PRODUCTS", "PRODUCTS_VIEW", "View products"},
            {"PRODUCTS", "PRODUCTS_CREATE", "Create products"},
            {"PRODUCTS", "PRODUCTS_EDIT", "Edit products"},
            {"PRODUCTS", "PRODUCTS_DELETE", "Delete products"},
            {"WAREHOUSES", "WAREHOUSES_VIEW", "View warehouses"},
            {"WAREHOUSES", "WAREHOUSES_CREATE", "Create warehouses"},
            {"WAREHOUSES", "WAREHOUSES_EDIT", "Edit warehouses"},
            {"WAREHOUSES", "WAREHOUSES_DELETE", "Delete warehouses"},
            {"TAX_RATES", "TAX_RATES_VIEW", "View tax rates"},
            {"TAX_RATES", "TAX_RATES_CREATE", "Create tax rates"},
            {"TAX_RATES", "TAX_RATES_EDIT", "Edit tax rates"},
            {"TAX_RATES", "TAX_RATES_DELETE", "Delete tax rates"},
            {"STOCK", "STOCK_VIEW", "View stock levels"},
            {"STOCK", "STOCK_CREATE", "Create stock entries"},
            {"STOCK", "STOCK_EDIT", "Adjust stock"},
            {"STOCK", "STOCK_DELETE", "Delete stock entries"},
            {"PURCHASE_ORDERS", "PURCHASE_ORDERS_VIEW", "View purchase orders"},
            {"PURCHASE_ORDERS", "PURCHASE_ORDERS_CREATE", "Create purchase orders"},
            {"PURCHASE_ORDERS", "PURCHASE_ORDERS_EDIT", "Edit purchase orders"},
            {"PURCHASE_ORDERS", "PURCHASE_ORDERS_DELETE", "Delete purchase orders"},
            {"GRNS", "GRNS_VIEW", "View goods received notes"},
            {"GRNS", "GRNS_CREATE", "Create goods received notes"},
            {"GRNS", "GRNS_EDIT", "Edit goods received notes"},
            {"GRNS", "GRNS_DELETE", "Delete goods received notes"},
            {"QUOTATIONS", "QUOTATIONS_VIEW", "View quotations"},
            {"QUOTATIONS", "QUOTATIONS_CREATE", "Create quotations"},
            {"QUOTATIONS", "QUOTATIONS_EDIT", "Edit quotations"},
            {"QUOTATIONS", "QUOTATIONS_DELETE", "Delete quotations"},
            {"ORDERS", "ORDERS_VIEW", "View orders"},
            {"ORDERS", "ORDERS_CREATE", "Create orders"},
            {"ORDERS", "ORDERS_EDIT", "Edit orders"},
            {"ORDERS", "ORDERS_DELETE", "Delete orders"},
            {"DELIVERIES", "DELIVERIES_VIEW", "View deliveries"},
            {"DELIVERIES", "DELIVERIES_CREATE", "Create deliveries"},
            {"DELIVERIES", "DELIVERIES_EDIT", "Edit deliveries"},
            {"DELIVERIES", "DELIVERIES_DELETE", "Delete deliveries"},
            {"INVOICES", "INVOICES_VIEW", "View invoices"},
            {"INVOICES", "INVOICES_CREATE", "Create invoices"},
            {"INVOICES", "INVOICES_EDIT", "Edit invoices"},
            {"INVOICES", "INVOICES_DELETE", "Delete invoices"},
            {"PAYMENTS", "PAYMENTS_VIEW", "View payments"},
            {"PAYMENTS", "PAYMENTS_CREATE", "Create payments"},
            {"PAYMENTS", "PAYMENTS_EDIT", "Edit payments"},
            {"PAYMENTS", "PAYMENTS_DELETE", "Delete payments"},
            {"RETURNS", "RETURNS_VIEW", "View returns"},
            {"RETURNS", "RETURNS_CREATE", "Create returns"},
            {"RETURNS", "RETURNS_EDIT", "Edit returns"},
            {"RETURNS", "RETURNS_DELETE", "Delete returns"},
            {"CREDIT_NOTES", "CREDIT_NOTES_VIEW", "View credit notes"},
            {"CREDIT_NOTES", "CREDIT_NOTES_CREATE", "Create credit notes"},
            {"CREDIT_NOTES", "CREDIT_NOTES_EDIT", "Edit credit notes"},
            {"CREDIT_NOTES", "CREDIT_NOTES_DELETE", "Delete credit notes"},
            {"BOM", "BOM_VIEW", "View bill of materials"},
            {"BOM", "BOM_CREATE", "Create bill of materials"},
            {"BOM", "BOM_EDIT", "Edit bill of materials"},
            {"BOM", "BOM_DELETE", "Delete bill of materials"},
            {"PRODUCTION_ORDERS", "PRODUCTION_ORDERS_VIEW", "View production orders"},
            {"PRODUCTION_ORDERS", "PRODUCTION_ORDERS_CREATE", "Create production orders"},
            {"PRODUCTION_ORDERS", "PRODUCTION_ORDERS_EDIT", "Edit production orders"},
            {"PRODUCTION_ORDERS", "PRODUCTION_ORDERS_DELETE", "Delete production orders"},
            {"REQUISITIONS", "REQUISITIONS_VIEW", "View requisitions"},
            {"REQUISITIONS", "REQUISITIONS_CREATE", "Create requisitions"},
            {"REQUISITIONS", "REQUISITIONS_EDIT", "Edit requisitions"},
            {"REQUISITIONS", "REQUISITIONS_APPROVE", "Approve requisitions"},
            {"REQUISITIONS", "REQUISITIONS_REQUEST", "Submit requisition requests"},
            {"ADMIN", "ADMIN_USERS", "Manage users"},
            {"ADMIN", "ADMIN_ROLES", "Manage roles"},
        };

        Map<String, Permission> permMap = new HashMap<>();
        for (String[] def : permDefs) {
            Permission p = permissionRepository.save(Permission.builder()
                    .module(def[0]).code(def[1]).description(def[2]).build());
            permMap.put(p.getCode(), p);
        }

        // ── 1. ADMIN — CRUD everything ─────────────────────────────────
        Role adminRole = roleRepository.save(Role.builder()
                .name("ADMIN")
                .description("Full system administrator – CRUD on all modules")
                .permissions(new HashSet<>(permMap.values()))
                .build());

        // ── 2. SALES_MANAGER — Customers CRU, Suppliers R, Products R, Stock R,
        //       Quotations CRUD, Orders CRU, Deliveries CRU, Invoices CRU,
        //       Payments R, Credit Notes CRU
        roleRepository.save(Role.builder()
                .name("SALES_MANAGER")
                .description("Sales team manager")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("CUSTOMERS_VIEW"), permMap.get("CUSTOMERS_CREATE"), permMap.get("CUSTOMERS_EDIT"),
                        permMap.get("SUPPLIERS_VIEW"),
                        permMap.get("PRODUCTS_VIEW"),
                        permMap.get("STOCK_VIEW"),
                        permMap.get("QUOTATIONS_VIEW"), permMap.get("QUOTATIONS_CREATE"), permMap.get("QUOTATIONS_EDIT"), permMap.get("QUOTATIONS_DELETE"),
                        permMap.get("ORDERS_VIEW"), permMap.get("ORDERS_CREATE"), permMap.get("ORDERS_EDIT"),
                        permMap.get("DELIVERIES_VIEW"), permMap.get("DELIVERIES_CREATE"), permMap.get("DELIVERIES_EDIT"),
                        permMap.get("INVOICES_VIEW"), permMap.get("INVOICES_CREATE"), permMap.get("INVOICES_EDIT"),
                        permMap.get("PAYMENTS_VIEW"),
                        permMap.get("CREDIT_NOTES_VIEW"), permMap.get("CREDIT_NOTES_CREATE"), permMap.get("CREDIT_NOTES_EDIT"),
                        permMap.get("EMPLOYEES_VIEW")
                ))
                .build());

        // ── 3. SALES_REP — Customers CRU, Products R, Stock R,
        //       Quotations CRU*, Orders CR*, Deliveries R, Invoices R, Payments R
        roleRepository.save(Role.builder()
                .name("SALES_REP")
                .description("Sales representative (* = own records only)")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("CUSTOMERS_VIEW"), permMap.get("CUSTOMERS_CREATE"), permMap.get("CUSTOMERS_EDIT"),
                        permMap.get("PRODUCTS_VIEW"),
                        permMap.get("STOCK_VIEW"),
                        permMap.get("QUOTATIONS_VIEW"), permMap.get("QUOTATIONS_CREATE"), permMap.get("QUOTATIONS_EDIT"),
                        permMap.get("ORDERS_VIEW"), permMap.get("ORDERS_CREATE"),
                        permMap.get("DELIVERIES_VIEW"),
                        permMap.get("INVOICES_VIEW"),
                        permMap.get("PAYMENTS_VIEW"),
                        permMap.get("EMPLOYEES_VIEW")
                ))
                .build());

        // ── 4. STOCK_MANAGER — Suppliers CRU, Products CRUD, Stock CRUD,
        //       Orders R, Deliveries RU, POs CRUD, GRNs CRUD, Production R,
        //       Requisitions RU
        roleRepository.save(Role.builder()
                .name("STOCK_MANAGER")
                .description("Warehouse and inventory manager")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("SUPPLIERS_VIEW"), permMap.get("SUPPLIERS_CREATE"), permMap.get("SUPPLIERS_EDIT"),
                        permMap.get("PRODUCTS_VIEW"), permMap.get("PRODUCTS_CREATE"), permMap.get("PRODUCTS_EDIT"), permMap.get("PRODUCTS_DELETE"),
                        permMap.get("STOCK_VIEW"), permMap.get("STOCK_CREATE"), permMap.get("STOCK_EDIT"), permMap.get("STOCK_DELETE"),
                        permMap.get("ORDERS_VIEW"),
                        permMap.get("DELIVERIES_VIEW"), permMap.get("DELIVERIES_EDIT"),
                        permMap.get("PURCHASE_ORDERS_VIEW"), permMap.get("PURCHASE_ORDERS_CREATE"), permMap.get("PURCHASE_ORDERS_EDIT"), permMap.get("PURCHASE_ORDERS_DELETE"),
                        permMap.get("GRNS_VIEW"), permMap.get("GRNS_CREATE"), permMap.get("GRNS_EDIT"), permMap.get("GRNS_DELETE"),
                        permMap.get("PRODUCTION_ORDERS_VIEW"),
                        permMap.get("REQUISITIONS_VIEW"), permMap.get("REQUISITIONS_EDIT"),
                        permMap.get("EMPLOYEES_VIEW")
                ))
                .build());

        // ── 5. WAREHOUSE_CLERK — Products R, Stock RU, Deliveries RU,
        //       POs R, GRNs CRU, Requisitions RU
        roleRepository.save(Role.builder()
                .name("WAREHOUSE_CLERK")
                .description("Warehouse clerk")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("PRODUCTS_VIEW"),
                        permMap.get("STOCK_VIEW"), permMap.get("STOCK_EDIT"),
                        permMap.get("DELIVERIES_VIEW"), permMap.get("DELIVERIES_EDIT"),
                        permMap.get("PURCHASE_ORDERS_VIEW"),
                        permMap.get("GRNS_VIEW"), permMap.get("GRNS_CREATE"), permMap.get("GRNS_EDIT"),
                        permMap.get("REQUISITIONS_VIEW"), permMap.get("REQUISITIONS_EDIT")
                ))
                .build());

        // ── 6. PRODUCTION_MGR — Products CRU, Stock R, POs CR, Production CRUD
        roleRepository.save(Role.builder()
                .name("PRODUCTION_MGR")
                .description("Production operations manager")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("PRODUCTS_VIEW"), permMap.get("PRODUCTS_CREATE"), permMap.get("PRODUCTS_EDIT"),
                        permMap.get("STOCK_VIEW"),
                        permMap.get("PURCHASE_ORDERS_VIEW"), permMap.get("PURCHASE_ORDERS_CREATE"),
                        permMap.get("PRODUCTION_ORDERS_VIEW"), permMap.get("PRODUCTION_ORDERS_CREATE"), permMap.get("PRODUCTION_ORDERS_EDIT"), permMap.get("PRODUCTION_ORDERS_DELETE"),
                        permMap.get("BOM_VIEW"), permMap.get("BOM_CREATE"), permMap.get("BOM_EDIT"), permMap.get("BOM_DELETE"),
                        permMap.get("EMPLOYEES_VIEW")
                ))
                .build());

        // ── 7. FINANCE_MANAGER — Customers RU, Suppliers RU, Products R, Stock R,
        //       Orders R, Deliveries R, Invoices CRU, Payments CRUD, POs R, GRNs R,
        //       Credit Notes CRU
        roleRepository.save(Role.builder()
                .name("FINANCE_MANAGER")
                .description("Financial operations manager")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("CUSTOMERS_VIEW"), permMap.get("CUSTOMERS_EDIT"),
                        permMap.get("SUPPLIERS_VIEW"), permMap.get("SUPPLIERS_EDIT"),
                        permMap.get("PRODUCTS_VIEW"),
                        permMap.get("STOCK_VIEW"),
                        permMap.get("ORDERS_VIEW"),
                        permMap.get("DELIVERIES_VIEW"),
                        permMap.get("INVOICES_VIEW"), permMap.get("INVOICES_CREATE"), permMap.get("INVOICES_EDIT"),
                        permMap.get("PAYMENTS_VIEW"), permMap.get("PAYMENTS_CREATE"), permMap.get("PAYMENTS_EDIT"), permMap.get("PAYMENTS_DELETE"),
                        permMap.get("PURCHASE_ORDERS_VIEW"),
                        permMap.get("GRNS_VIEW"),
                        permMap.get("CREDIT_NOTES_VIEW"), permMap.get("CREDIT_NOTES_CREATE"), permMap.get("CREDIT_NOTES_EDIT"),
                        permMap.get("EMPLOYEES_VIEW")
                ))
                .build());

        // ── 8. FINANCE_CLERK — Invoices CR, Payments CR, Credit Notes R
        roleRepository.save(Role.builder()
                .name("FINANCE_CLERK")
                .description("Finance clerk – limited financial access")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("CUSTOMERS_VIEW"),
                        permMap.get("INVOICES_VIEW"), permMap.get("INVOICES_CREATE"),
                        permMap.get("PAYMENTS_VIEW"), permMap.get("PAYMENTS_CREATE"),
                        permMap.get("CREDIT_NOTES_VIEW")
                ))
                .build());

        // ── 9. DEPT_USER — Products R, Stock R, Requisitions CR* + Request
        roleRepository.save(Role.builder()
                .name("DEPT_USER")
                .description("Department user – own requisitions only")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("PRODUCTS_VIEW"),
                        permMap.get("STOCK_VIEW"),
                        permMap.get("REQUISITIONS_VIEW"), permMap.get("REQUISITIONS_CREATE"),
                        permMap.get("REQUISITIONS_REQUEST")
                ))
                .build());

        // ── 10. EXECUTIVE — Read-only across all modules
        roleRepository.save(Role.builder()
                .name("EXECUTIVE")
                .description("Executive – read-only access to all modules and reports")
                .permissions(Set.of(
                        permMap.get("DASHBOARD_VIEW"),
                        permMap.get("CUSTOMERS_VIEW"),
                        permMap.get("SUPPLIERS_VIEW"),
                        permMap.get("EMPLOYEES_VIEW"),
                        permMap.get("PRODUCTS_VIEW"),
                        permMap.get("WAREHOUSES_VIEW"),
                        permMap.get("TAX_RATES_VIEW"),
                        permMap.get("STOCK_VIEW"),
                        permMap.get("PURCHASE_ORDERS_VIEW"),
                        permMap.get("GRNS_VIEW"),
                        permMap.get("QUOTATIONS_VIEW"),
                        permMap.get("ORDERS_VIEW"),
                        permMap.get("DELIVERIES_VIEW"),
                        permMap.get("INVOICES_VIEW"),
                        permMap.get("PAYMENTS_VIEW"),
                        permMap.get("RETURNS_VIEW"),
                        permMap.get("CREDIT_NOTES_VIEW"),
                        permMap.get("BOM_VIEW"),
                        permMap.get("PRODUCTION_ORDERS_VIEW"),
                        permMap.get("REQUISITIONS_VIEW")
                ))
                .build());

        // Create default admin user: admin / admin123
        appUserRepository.save(AppUser.builder()
                .username("admin")
                .password(passwordEncoder.encode("admin123"))
                .fullName("System Administrator")
                .email("admin@assetmanager.co.za")
                .active(true)
                .roles(Set.of(adminRole))
                .build());

        log.info("Seeded {} permissions, {} roles, 1 admin user (admin/admin123).",
                permMap.size(), roleRepository.count());
    }

    // ─── Helpers ────────────────────────────────────────────────────────
    private BigDecimal bd(String val) {
        return new BigDecimal(val);
    }

    @SuppressWarnings("unchecked")
    private <T> T pick(T[] arr) {
        return arr[rng.nextInt(arr.length)];
    }

    private <T> T pick(List<T> list) {
        return list.get(rng.nextInt(list.size()));
    }
}
