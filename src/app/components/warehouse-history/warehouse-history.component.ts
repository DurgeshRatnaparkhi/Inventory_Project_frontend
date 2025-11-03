import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { WarehouseService } from '../../services/warehouse.service';

// ✅ Interface defining structure of a warehouse history record
interface WarehouseHistory {
  warehouseId: number;
  action: string;
  changedBy: string;
  changedAt: Date;
  oldData: any;
  newData: any;
}

@Component({
  selector: 'app-warehouse-history',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './warehouse-history.component.html',
  styleUrls: ['./warehouse-history.component.css'],
  providers: [DatePipe] // Provides DatePipe locally for formatting dates
})
export class WarehouseHistoryComponent implements OnInit {

  // Stores all history records fetched from backend
  allWarehouseHistory: WarehouseHistory[] = [];

  // Stores currently visible (paginated) records
  paginatedHistory: WarehouseHistory[] = [];

  // Pagination variables
  page = 0;              // Current page index (0-based)
  size = 10;             // Number of items per page
  totalPages = 0;        // Total number of pages
  jumpPage: number | null = null; // Input value for manual page jump

  // Injecting WarehouseService (for API calls) and DatePipe (for formatting)
  constructor(
    private warehouseService: WarehouseService,
    private datePipe: DatePipe
  ) {}

  // 🔹 Lifecycle hook — loads data when component initializes
  ngOnInit(): void {
    this.loadAllWarehouseHistory();
  }

  // 🔹 Fetch all warehouse history records from backend
  loadAllWarehouseHistory() {
    this.warehouseService.getAllWarehouseHistory().subscribe({
      next: (history: any[]) => {
        // Transform the data structure received from backend
        this.allWarehouseHistory = history.map(h => {
          // Parse old/new data strings into JSON objects if needed
          const oldData = typeof h.oldData === 'string' ? JSON.parse(h.oldData) : h.oldData || {};
          const newData = typeof h.newData === 'string' ? JSON.parse(h.newData) : h.newData || {};

          // Merge both old and new data with fallbacks for missing fields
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

          // Return structured record
          return {
            warehouseId: h.warehouseId,
            action: h.action,
            changedBy: h.changedBy,
            changedAt: new Date(h.changedAt), // Convert timestamp to Date
            oldData,
            newData: finalData
          };
        });

        // 🔽 Sort history by most recent change first
        this.allWarehouseHistory.sort((a, b) => b.changedAt.getTime() - a.changedAt.getTime());

        // Initialize pagination info
        this.totalPages = Math.ceil(this.allWarehouseHistory.length / this.size);
        this.updatePaginatedData();
      },
      error: () => {
        // Log error if API call fails
        console.error('Failed to load warehouse history.');
      }
    });
  }

  // 🔹 Updates the currently visible paginated data slice
  private updatePaginatedData(): void {
    const start = this.page * this.size;
    const end = start + this.size;
    this.paginatedHistory = this.allWarehouseHistory.slice(start, end);
  }

  // 🔹 Navigate to previous page
  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.updatePaginatedData();
    }
  }

  // 🔹 Navigate to next page
  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.updatePaginatedData();
    }
  }

  // 🔹 Navigate directly to a given page (zero-based index)
  goToPage(pageNum: number) {
    if (pageNum >= 0 && pageNum < this.totalPages) {
      this.page = pageNum;
      this.updatePaginatedData();
    }
  }

  // 🔹 Jump to page based on user input (1-based index)
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.page = this.jumpPage - 1; // Convert to zero-based index
      this.updatePaginatedData();
      this.jumpPage = null; // Clear the input after jump
    } else {
      // Show SweetAlert warning for invalid input
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }

  // 🔹 Format date into a short, readable form using Angular DatePipe
  formatDate(date: Date): string {
    return this.datePipe.transform(date, 'short') || '';
  }

  // Close the browser window
  closeWindow(): void {
    window.close();
  }
}
