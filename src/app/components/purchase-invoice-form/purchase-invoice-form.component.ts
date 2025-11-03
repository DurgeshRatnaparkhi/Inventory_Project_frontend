import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { PurchaseInvoiceService } from '../../services/purchase-invoice.service';
import { SupplierService } from '../../services/supplier.service';
import { PurchaseInvoice } from '../../models/purchase-invoice/purchase-invoice.module';
import { Supplier } from '../../models/Supplier.Model';
import { Product } from '../../services/admin-product.service';

@Component({
  selector: 'app-purchase-invoice-form',
  standalone: false,
  templateUrl: './purchase-invoice-form.component.html'
})
export class PurchaseInvoiceFormComponent implements OnInit {

  suppliers: Supplier[] = [];  // List of suppliers for dropdown
  products: Product[] = [];    // List of products for selected supplier

  // Invoice model
  invoice: PurchaseInvoice = {
    invoiceNo: '',              // Invoice number (auto-generated)
    supplierName: '',           // Selected supplier
    sentTo: 'Admin',            // Default recipient
    date: new Date().toISOString().substring(0,10), // Current date
    subtotal: 0,
    tax: 0,
    grandTotal: 0,
    paymentStatus: 'PAID',      // Default payment status
    items: []                   // List of invoice items
  };

  constructor(
    private invoiceService: PurchaseInvoiceService,
    private supplierService: SupplierService
  ) {}

  ngOnInit(): void {
    this.loadSuppliers();                    // Load supplier list
    this.invoice.invoiceNo = this.generateInvoiceNumber(); // Auto-generate invoice number
  }

  /**
   * Fetch all suppliers from backend
   */
  loadSuppliers() {
    this.supplierService.getAllSuppliers().subscribe(res => {
      this.suppliers = res;
    });
  }

  /**
   * Called when supplier dropdown changes
   * - Clears previous products and items
   * - Loads products for selected supplier
   */
  onSupplierChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const supplierId = Number(select.value);

    this.products = [];
    this.invoice.items = [];

    if (supplierId) {
      this.invoiceService.getProductsBySupplier(supplierId).subscribe(res => {
        this.products = res;
      });
    }
  }

  /**
   * Add a new empty item to the invoice
   */
  addItem() {
    this.invoice.items.push({ productName: '', quantity: 1, price: 0, total: 0 });
  }

  /**
   * Remove an item by index and recalculate totals
   */
  removeItem(index: number) {
    this.invoice.items.splice(index, 1);
    this.calculateTotals();
  }

  /**
   * Called when a product is selected in an item row
   * - Sets price and calculates total for the item
   * - Recalculates invoice totals
   */
  onProductSelect(itemIndex: number) {
    const item = this.invoice.items[itemIndex];
    const selected = this.products.find(p => p.name === item.productName);
    if (selected) {
      item.price = selected.price ?? 0;
      item.total = item.price * item.quantity;
    } else {
      item.price = 0;
      item.total = 0;
    }
    this.calculateTotals();
  }

  /**
   * Calculate subtotal, tax, and grand total of the invoice
   */
  calculateTotals() {
    this.invoice.subtotal = this.invoice.items.reduce((sum, item) => {
      item.total = (item.quantity * (item.price ?? 0)); // Update item total
      return sum + item.total;
    }, 0);

    this.invoice.tax = +(this.invoice.subtotal * 0.12).toFixed(2);  // 12% tax
    this.invoice.grandTotal = this.invoice.subtotal + this.invoice.tax;
  }

  /**
   * Submit invoice to backend
   * - Recalculates totals before sending
   * - Shows success/error messages
   * - Resets invoice and product list on success
   */
  submitInvoice() {
    this.calculateTotals();
    this.invoiceService.createInvoice(this.invoice).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Invoice Created',
          text: `Invoice #${this.invoice.invoiceNo} has been created successfully!`,
          timer: 2000,
          showConfirmButton: false
        });

        // Reset invoice and products
        this.invoice = { ...this.invoice, items: [], subtotal: 0, tax: 0, grandTotal: 0 };
        this.products = [];
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to create invoice.',
        });
        console.error(err);
      }
    });
  }

  /**
   * Generate a unique invoice number
   * Format: INV-YYYYMMDD-RANDOM4DIGITS
   */
  generateInvoiceNumber(): string {
    const datePart = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `INV-${datePart}-${randomPart}`;
  }
}
