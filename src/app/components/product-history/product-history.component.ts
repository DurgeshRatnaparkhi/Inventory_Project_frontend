import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import Swal from 'sweetalert2';
import { AdminProductService } from '../../services/admin-product.service';
import { AuthService } from '../../services/auth.service';
import { WarehouseService } from '../../services/warehouse.service';

@Component({
  selector: 'app-product-history',
  standalone: false,
  templateUrl: './product-history.component.html',
  styleUrls: ['./product-history.component.css'],
  providers: [DatePipe] // ✅ provide DatePipe for formatting dates
})
export class ProductHistoryComponent implements OnInit {
  allHistory: any[] = [];          // full history list
  paginatedHistory: any[] = [];    // current page list
  loading = true;                  // loader flag

  // Pagination controls
  currentPage = 1;
  pageSize = 10;   
  totalPages = 1;
  jumpPage: number | null = null;  // input for jump-to-page feature

  constructor(
    private productService: AdminProductService,
    private authService: AuthService,
    private warehouseService: WarehouseService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    // Load product history when component initializes
    this.loadProductHistory();
  }

  /**
   * Fetch all product history and filter based on role
   */
  loadProductHistory() {
    const role = this.authService.getRole(); // "ADMIN" or "MANAGER"

    this.productService.getAllProductHistory().subscribe({
      next: (data) => {
        // Normalize history data to consistent format
        let history = data.map((h: any) => ({
          productId: h.productId,
          name: h.name,
          sku: h.sku,
          description: h.description,
          price: h.price,
          stock: h.stock,
          categoryName: h.categoryName ?? h.category?.name,
          warehouseId: h.warehouseId,
          warehouseName: h.warehouseName ?? h.warehouse?.name,
          action: h.action,
          modifiedBy: h.modifiedBy,
          modifiedDate: h.modifiedDate
        }));

        if (role === 'MANAGER') {
          // Filter history only for manager's assigned warehouses
          this.warehouseService.getMyWarehouses().subscribe({
            next: (whData: any) => {
              const myWarehouseIds = (whData.content || whData).map((w: any) => w.id);
              this.allHistory = history.filter(h => myWarehouseIds.includes(h.warehouseId));
              this.afterHistoryLoad();
            },
            error: (err) => {
              console.error('Failed to load manager warehouses:', err);
              this.allHistory = [];
              this.afterHistoryLoad();
            }
          });
        } else {
          // Admin sees all history
          this.allHistory = history;
          this.afterHistoryLoad();
        }
      },
      error: (err) => {
        console.error('Error loading history:', err);
        this.loading = false;
      }
    });
  }

  /**
   * Called after fetching and filtering history
   * Sets pagination and updates current page
   */
  private afterHistoryLoad(): void {
    this.totalPages = Math.ceil(this.allHistory.length / this.pageSize);
    this.currentPage = 1;
    this.updatePaginatedData();
    this.loading = false;
  }

  /**
   * Update paginatedHistory based on currentPage and pageSize
   */
  private updatePaginatedData(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedHistory = this.allHistory.slice(start, end);
  }

  // Navigate to previous page
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedData();
    }
  }

  // Navigate to next page
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedData();
    }
  }

  // Navigate to a specific page number
  goToPage(pageNum: number) {
    if (pageNum >= 1 && pageNum <= this.totalPages) {
      this.currentPage = pageNum;
      this.updatePaginatedData();
    }
  }

  // Navigate to page entered in jumpPage input
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.currentPage = this.jumpPage;
      this.updatePaginatedData();
      this.jumpPage = null;
    } else {
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }

  // Format date string using Angular DatePipe
  formatDate(dateStr: string): string {
    return this.datePipe.transform(dateStr, 'dd/MM/yyyy') || '';
  }

  // Close the browser window
  closeWindow(): void {
    window.close();
  }
}
