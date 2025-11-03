import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AdminCategoryService, CategoryDto } from '../../../services/admin-category.service';
import { AdminProductService, Product } from '../../../services/admin-product.service';
import { CustomerService } from '../../../services/customer.service';
import { InvoiceService } from '../../../services/invoice.service';
import { Order, SalesOrdersService } from '../../../services/sales-orders.service';
import { WarehouseService } from '../../../services/warehouse.service';

@Component({
  standalone: false, // part of module
  selector: 'app-order-form',
  templateUrl: './order-form.component.html',
  styleUrls: ['./order-form.component.css']
})
export class OrderFormComponent implements OnInit {

  /** Lists and selections */
  customers: any[] = [];
  managerWarehouses: any[] = [];
  products: Product[] = [];
  filteredProducts: Product[] = [];
  
  categories: CategoryDto[] = [];  // ✅ all categories
  selectedCategoryId: number | null = null; // ✅ dropdown category

  selectedWarehouseId: number | null = null;
  customerId: number | null = null;
  selectedProducts: any[] = [];
  productSearchTerm: string = '';

  /** Customer detail fields */
  customerName: string = '';
  customerEmail: string = '';
  customerPhone: string = '';
  customerAddress: string = '';

  /** Flags for order confirmation & latest order */
  orderConfirmed: boolean = false;
  latestOrderId: number | null | undefined = null;

  constructor(
    private customerService: CustomerService,
    private warehouseService: WarehouseService,
    private salesOrderService: SalesOrdersService,
    private productService: AdminProductService,
    private categoryService: AdminCategoryService,
    private invoiceService: InvoiceService,  // ✅ Inject for invoice generation
    private router: Router,
  ) {}

  /** Angular init hook */
  ngOnInit(): void {
    this.loadCustomers();

    // Load warehouses managed by current user
    this.warehouseService.getMyWarehouses().subscribe(res => {
      console.log('Loaded warehouses:', res);
      this.managerWarehouses = Array.isArray(res) ? res : res.content;
    });

    // Load all products
    this.productService.getAllProductsNoPagination().subscribe({
      next: (res) => {
        console.log('Loaded products from API:', res);
        this.products = res;
        if (this.selectedWarehouseId) {
          this.onWarehouseChange(); // filter products if warehouse already selected
        }
      },
      error: (err) => {
        console.error('Error loading products:', err);
        Swal.fire('Error', 'Failed to load products. Please check if you are logged in and have permissions.', 'error');
        this.products = [];
      }
    });

    // Load all categories
    this.categoryService.getAllCategories().subscribe(res => this.categories = res);
  }

  /** Load customers from backend */
  private loadCustomers() {
    this.customerService.getCustomers().subscribe(res => this.customers = res);
  }

  /** ✅ Filter products by selected warehouse */
  onWarehouseChange() {
    console.log('onWarehouseChange called');
    console.log('Selected Warehouse ID:', this.selectedWarehouseId);
    console.log('Products:', this.products);

    if (this.selectedWarehouseId && this.products && Array.isArray(this.products)) {
      const warehouseIdNum = Number(this.selectedWarehouseId);
      console.log('Filtering for warehouse ID:', warehouseIdNum);
      
      this.filteredProducts = this.products.filter(p => p.warehouseId === warehouseIdNum);
      console.log('Filtered Products:', this.filteredProducts);

      // Reset selections and quantities
      this.selectedProducts = [];
      this.filteredProducts.forEach(p => p.selectedQty = 1);
      this.productSearchTerm = '';
    } else {
      console.log('No warehouse selected or products not loaded');
      this.filteredProducts = [];
      this.selectedProducts = [];
    }
  }

  /** ✅ Filter products by search term and category */
  filterProducts() {
    if (!this.selectedWarehouseId || !this.products || !Array.isArray(this.products)) return;

    const q = this.productSearchTerm.trim().toLowerCase();

    this.filteredProducts = this.products.filter(p =>
      p.warehouseId === Number(this.selectedWarehouseId) &&
      (!this.selectedCategoryId || Number(p.categoryId) === Number(this.selectedCategoryId)) &&
      (
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.price?.toString().includes(q) ||
        p.stock?.toString().includes(q)
      )
    );
  }

  /** ✅ Check if a product is selected */
  isProductSelected(product: Product): boolean {
    return this.selectedProducts.some(p => p.id === product.id);
  }

  /** ✅ Toggle product selection for order */
  toggleProductSelection(product: Product) {
    const index = this.selectedProducts.findIndex(p => p.id === product.id);
    if (index > -1) {
      this.selectedProducts.splice(index, 1); // deselect
    } else {
      this.selectedProducts.push(product); // select
    }
  }

  /** ✅ When customer dropdown changes, populate fields */
  onCustomerChange() {
    if (this.customerId) {
      const selected = this.customers.find(c => c.id === this.customerId);
      if (selected) {
        this.customerName = selected.name;
        this.customerEmail = selected.email;
        this.customerPhone = selected.phone;
        this.customerAddress = selected.address;
      } else {
        this.clearCustomerFields();
      }
    } else {
      this.clearCustomerFields();
    }
  }

  /** ✅ When typing customer name, auto-fill details if existing */
  onCustomerNameInput() {
    if (!this.customerName) {
      this.clearCustomerFields();
      return;
    }
    const match = this.customers.find(c => c.name.toLowerCase() === this.customerName.toLowerCase());
    if (match) {
      this.customerId = match.id;
      this.customerEmail = match.email;
      this.customerPhone = match.phone;
      this.customerAddress = match.address;
    } else {
      this.customerId = null;
      this.customerEmail = '';
      this.customerPhone = '';
      this.customerAddress = '';
    }
  }

  /** ✅ Clear all customer fields */
  clearCustomerFields() {
    this.customerName = '';
    this.customerEmail = '';
    this.customerPhone = '';
    this.customerAddress = '';
  }

  /** ✅ Save a new customer */
  saveNewCustomer() {
    if (!this.customerName || !this.customerEmail) {
      Swal.fire('⚠️ Warning', 'Please enter at least name and email', 'warning');
      return;
    }

    // Check if email already exists
    const emailExists = this.customers.some(c => c.email.toLowerCase() === this.customerEmail.toLowerCase());
    if (emailExists) {
      Swal.fire('⚠️ Warning', 'This email is already registered.', 'warning');
      return;
    }

    const newCustomer = {
      name: this.customerName,
      email: this.customerEmail,
      phone: this.customerPhone,
      address: this.customerAddress
    };

    this.customerService.addCustomer(newCustomer).subscribe({
      next: saved => {
        Swal.fire('✅ Success', 'New customer saved successfully!', 'success');
        this.loadCustomers();
        this.customerId = saved.id;
      },
      error: err => {
        console.error(err);
        Swal.fire('❌ Error', 'Failed to save new customer', 'error');
      }
    });
  }

  /** ✅ Confirm and place the order */
  confirmOrder() {
    if (!this.selectedProducts.length) {
      Swal.fire('⚠️ Warning', 'Please select at least one product', 'warning');
      return;
    }

    if (!this.customerId && !(this.customerName && this.customerEmail)) {
      Swal.fire('⚠️ Warning', 'Please select a customer or enter new customer details', 'warning');
      return;
    }

    if (!this.selectedWarehouseId) {
      Swal.fire('⚠️ Warning', 'Please select a warehouse', 'warning');
      return;
    }

    const placeOrder = (finalCustomerId: number) => {
      const order: Order = {
        customerId: finalCustomerId,
        products: this.selectedProducts.map(p => ({
          productId: p.id,
          warehouseId: Number(this.selectedWarehouseId),
          quantity: p.selectedQty
        }))
      };

      this.salesOrderService.placeOrder(order).subscribe({
        next: res => {
          Swal.fire('✅ Success', 'Order placed successfully!', 'success');
          this.latestOrderId = res.id;
          this.orderConfirmed = true;
          this.router.navigate(['/order-details'], { queryParams: { orderId: res.id } });
        },
        error: err => {
          console.error(err);
          Swal.fire('❌ Error', err?.error?.error || 'Failed to place order', 'error');
        }
      });
    };

    // Place order: existing or new customer
    if (this.customerId) {
      placeOrder(this.customerId);
    } else {
      const newCustomer = {
        name: this.customerName,
        email: this.customerEmail,
        phone: this.customerPhone,
        address: this.customerAddress
      };

      this.customerService.addCustomer(newCustomer).subscribe({
        next: saved => {
          this.customerId = saved.id;
          placeOrder(saved.id);
        },
        error: err => {
          console.error(err);
          Swal.fire('❌ Error', 'Failed to save new customer', 'error');
        }
      });
    }
  }

  /** ✅ Validate form before submission */
  isFormValid(): boolean {
    return !!(
      this.customerName &&
      this.customerEmail &&
      this.selectedWarehouseId &&
      this.selectedProducts.length > 0 &&
      this.selectedProducts.every(p => p.selectedQty > 0)
    );
  }

  /** Navigate back to manager home */
  home() {
    this.router.navigate(['/manager']);
  }

  /** Invoice generation commented out - can be re-enabled later */
  // generateInvoice() { ... }

}
