import { Component, OnInit } from '@angular/core';
import { Warehouse } from '../../../models/warehouse';
import { WarehouseService } from '../../../services/warehouse.service';
import { Router } from '@angular/router';
import { AuditLog } from '../../../models/audit-log.model';
import { AuditLogService } from '../../../services/audit-log.service';
import { DatePipe } from '@angular/common';
import Swal from 'sweetalert2';
import { CustomerService } from '../../../services/customer.service';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-get-warehouse',
  standalone: false,
  templateUrl: './get-warehouse.component.html',
  styleUrls: ['./get-warehouse.component.css'],
  providers: [DatePipe]
})
export class GetWarehouseComponent implements OnInit {

  // 🔹 Warehouse lists
  warehouses: Warehouse[] = [];
  filteredWarehouses: Warehouse[] = [];

  // 🔹 Search term for filtering
  searchTerm: string = '';

  // 🔹 Status messages
  successMessage: string = '';
  errorMessage: string = '';
  warningMessage: string = '';

  // 🔹 Loading indicator
  isLoading = false;

  // 🔹 Pagination for warehouse list
  page = 0;
  size = 10;
  totalPages = 0;
  jumpPage: number | null = null;
  paginatedWarehouses: Warehouse[] = [];

  // 🔹 Warehouse history visibility toggle
  showAllHistory: boolean = false;
  allWarehouseHistory: any[] = [];

  // 🔹 Related entities for ID name mapping
  customers: any[] = [];
  products: any[] = [];

  // 🔹 Pagination for warehouse history
  paginatedHistory: any[] = [];
  historyCurrentPage = 1;
  historyPageSize = 15;
  historyTotalPages = 1;

  constructor(
    private warehouseService: WarehouseService,
    private router: Router,
    private auditLogService: AuditLogService,
    private datePipe: DatePipe,
    private customerService: CustomerService,
    private productService: ProductService
  ) { }

  /** 🔹 Lifecycle hook — load data on init */
  ngOnInit(): void {
    this.getWarehouse();
    this.loadAllCustomers();
    this.loadAllProducts();
  }

  /** 🔹 Load all customers for mapping warehouse relationships */
  loadAllCustomers() {
    this.customerService.getCustomers().subscribe(data => {
      this.customers = data;
    });
  }

  /** 🔹 Load all products for reference in warehouse history or stock */
  loadAllProducts() {
    this.productService.getAllProducts().subscribe(data => {
      this.products = data;
    });
  }

  /** 🔹 Fetch all warehouses and handle different API response formats */
  getWarehouse() {
    this.isLoading = true;
    this.warehouseService.getWarehouse().subscribe({
      next: (data: any) => {
        console.log('Raw warehouse API response:', JSON.stringify(data, null, 2));
        let warehousesArray: any[] = [];

        // ✅ Handle multiple API response structures
        if (Array.isArray(data)) {
          warehousesArray = data;
        } else if (data && Array.isArray(data.content)) {
          warehousesArray = data.content;
        } else if (data && Array.isArray(data.data)) {
          warehousesArray = data.data;
        } else if (data && Array.isArray(data.warehouses)) {
          warehousesArray = data.warehouses;
        } else {
          console.error('Unexpected data format received for warehouses:', data);
          Swal.fire('Error', 'Unexpected data format received from server.', 'error');
        }

        // ✅ Sort warehouses by ID in descending order (newest first)
        warehousesArray.sort((a, b) => (b.id || 0) - (a.id || 0));

        // ✅ Assign and prepare pagination
        this.warehouses = warehousesArray;
        this.filteredWarehouses = [...warehousesArray];
        this.totalPages = Math.ceil(this.filteredWarehouses.length / this.size);
        this.updatePaginatedData();

        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching warehouses:', err);
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load warehouses', 'error');
      }
    });
  }

  /** 🔎 Filter warehouses based on search term */
  searchWarehouses() {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredWarehouses = [...this.warehouses];
    } else {
      // Search by name, code, location, city, or state
      this.filteredWarehouses = this.warehouses.filter(w =>
        w.name.toLowerCase().includes(term) ||
        w.code.toLowerCase().includes(term) ||
        w.location.toLowerCase().includes(term) ||
        w.city.toLowerCase().includes(term) ||
        w.state.toLowerCase().includes(term)
      );
    }

    // Update pagination after search
    this.totalPages = Math.ceil(this.filteredWarehouses.length / this.size);
    this.page = 0;
    this.updatePaginatedData();
  }

  /** 🔹 Update paginated data for warehouses */
  private updatePaginatedData(): void {
    const start = this.page * this.size;
    const end = start + this.size;
    this.paginatedWarehouses = this.filteredWarehouses.slice(start, end);
  }

  // 🔸 Pagination Controls
  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.updatePaginatedData();
    }
  }

  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.updatePaginatedData();
    }
  }

  goToPage(pageNum: number) {
    if (pageNum >= 0 && pageNum < this.totalPages) {
      this.page = pageNum;
      this.updatePaginatedData();
    }
  }

  /** 🔸 Jump to page by user input */
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.page = this.jumpPage - 1;
      this.updatePaginatedData();
      this.jumpPage = null;
    } else {
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }

  /** ✏️ Navigate to update warehouse form */
  updateWarehouse(id: number | undefined) {
    if (id === undefined) return;
    this.router.navigate(['update-warehouse', id]);
  }

  /** ➕ Navigate to create warehouse form */
  navigateToCreate() {
    this.router.navigate(['/create-warehouse']);
  }

  /** 🗑️ Delete a warehouse with confirmation alert */
  deleteWarehouse(id: number | undefined) {
    if (!id) return;

    Swal.fire({
      title: 'Are you sure?',
      text: 'This will delete the warehouse!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.warehouseService.deleteWarehouse(id).subscribe({
          next: () => {
            this.successMessage = "Warehouse deleted successfully!";
            this.getWarehouse();
            Swal.fire('Deleted!', 'Warehouse deleted successfully!', 'success');
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: () => {
            this.errorMessage = "Failed to delete warehouse.";
            Swal.fire('Error!', 'Failed to delete warehouse.', 'error');
            setTimeout(() => this.errorMessage = '', 3000);
          }
        });
      }
    });
  }

  /** 📦 View stock data for a specific warehouse */
  viewStock(warehouseId: number | undefined) {
    if (warehouseId === undefined) return;
    this.router.navigate(['/stock', warehouseId]);
  }

  /** 📜 Load full warehouse history with proper data parsing */
  loadAllWarehouseHistory() {
    this.warehouseService.getAllWarehouseHistory().subscribe({
      next: (history: any[]) => {
        this.allWarehouseHistory = history.map(h => {
          const oldData = typeof h.oldData === 'string' ? JSON.parse(h.oldData) : h.oldData || {};
          const newData = typeof h.newData === 'string' ? JSON.parse(h.newData) : h.newData || {};

          // Merge data with fallback in case fields are missing
          const finalData = {
            id: newData.id ?? oldData.id ?? '',
            name: newData.name ?? oldData.name ?? '',
            code: newData.code ?? oldData.code ?? '',
            location: newData.location ?? oldData.location ?? '',
            city: newData.city ?? oldData.city ?? '',
            state: newData.state ?? oldData.state ?? '',
            createdBy: newData.createdBy ?? oldData.createdBy ?? '',
            updatedBy: newData.updatedBy ?? oldData.updatedBy ?? ''
          };

          return {
            warehouseId: h.warehouseId,
            action: h.action,
            changedBy: h.changedBy,
            changedAt: new Date(h.changedAt),
            oldData,
            newData: finalData
          };
        });

        // Sort newest first
        this.allWarehouseHistory.sort((a, b) => b.changedAt.getTime() - a.changedAt.getTime());

        console.log('Sorted warehouse history changedAt dates:', this.allWarehouseHistory.map(h => h.changedAt));

        this.historyTotalPages = Math.ceil(this.allWarehouseHistory.length / this.historyPageSize);
        this.updateHistoryPaginatedData();
        this.showAllHistory = true;
      },
      error: () => {
        Swal.fire('Error', 'Failed to load warehouse history.', 'error');
      }
    });
  }

  /** 🔹 Update paginated warehouse history data */
  private updateHistoryPaginatedData(): void {
    const start = (this.historyCurrentPage - 1) * this.historyPageSize;
    const end = start + this.historyPageSize;
    this.paginatedHistory = this.allWarehouseHistory.slice(start, end);
  }

  // 🔹 History pagination controls
  historyNextPage(): void {
    if (this.historyCurrentPage < this.historyTotalPages) {
      this.historyCurrentPage++;
      this.updateHistoryPaginatedData();
    }
  }

  historyPreviousPage(): void {
    if (this.historyCurrentPage > 1) {
      this.historyCurrentPage--;
      this.updateHistoryPaginatedData();
    }
  }

  /** 🔹 Open history pages in new tab */
  openWarehouseHistory(): void {
    window.open('/warehouse-history', '_blank');
  }

  openStockHistory(): void {
    window.open('/stock-history', '_blank');
  }

  /** 🔹 Close all history view */
  closeAllHistory() {
    this.showAllHistory = false;
    this.allWarehouseHistory = [];
  }

  // 🔹 Helper methods to map related IDs to names
  getCustomerNameById(userId: number | undefined): string | null {
    if (!userId) return null;
    const customer = this.customers.find(c => c.id === userId);
    return customer ? customer.name : null;
  }

  getProductNameById(productId: number | undefined): string | null {
    if (!productId) return null;
    const product = this.products.find(p => p.id === productId);
    return product ? product.name : null;
  }

  getWarehouseNameById(warehouseId: number | undefined): string | null {
    if (!warehouseId) return null;
    const warehouse = this.warehouses.find((w: Warehouse) => w.id === warehouseId);
    return warehouse ? warehouse.name : null;
  }

  /** 🔹 Format date for display */
  formatDate(date: string): string {
    return this.datePipe.transform(date, 'medium') || '';
  }
}
