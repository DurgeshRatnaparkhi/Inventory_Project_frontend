import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { AuditLog } from '../../models/audit-log.model';
import { AuditLogService } from '../../services/audit-log.service';

@Component({
  selector: 'app-stock-history',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './stock-history.component.html',
  styleUrls: ['./stock-history.component.css'],
  providers: [DatePipe]  // ✅ Provides date formatting service
})
export class StockHistoryComponent implements OnInit {
  // Array to hold filtered logs from backend
  filteredLogs: AuditLog[] = [];
  
  // Array to hold currently displayed logs (paged)
  paginatedLogs: AuditLog[] = [];
  
  // Loading spinner state
  loading = true;

  // --------------------
  // Pagination variables
  // --------------------
  currentPage = 1;   // Current page number
  pageSize = 10;     // Number of items per page
  totalPages = 1;    // Total pages returned from backend

  // For "jump to page" input
  jumpPage: number | null = null;

  constructor(
    private auditLogService: AuditLogService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    // Load initial stock history on component init
    this.loading = true;
    this.loadAllStockHistory();
  }

  /**
   * Fetch all stock history logs from backend with pagination
   */
  loadAllStockHistory() {

    // Backend returns paged logs
    this.auditLogService.getAllAuditLogsPaged(this.currentPage - 1, this.pageSize).subscribe({
      next: (data) => {
        if (Array.isArray(data.content)) {
          // Backend already sorts by timestamp descending, assign directly
          this.filteredLogs = data.content;

          // Assign paginated logs for display
          this.paginatedLogs = [...this.filteredLogs];
          this.totalPages = data.totalPages || 1;
          this.loading = false;
        } else {
          // Handle empty or malformed response
          this.filteredLogs = [];
          this.paginatedLogs = [];
          this.totalPages = 1;
          this.loading = false;
        }
      },
      error: (err) => {
        console.error('Failed to load stock history:', err);
        this.loading = false;
      }
    });
  }

  /** Go to next page in pagination */
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadAllStockHistory();
    }
  }

  /** Go to previous page in pagination */
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadAllStockHistory();
    }
  }

  /** Go to specific page number */
  goToPage(pageNum: number) {
    if (pageNum >= 1 && pageNum <= this.totalPages) {
      this.currentPage = pageNum;
      this.loadAllStockHistory();
    }
  }

  /** Jump to page from input box */
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.currentPage = this.jumpPage;
      this.loadAllStockHistory();
      this.jumpPage = null; // clear input
    } else {
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }

  /** Format timestamp for display */
  formatDate(date: string): string {
    return this.datePipe.transform(date, 'short') || '';
  }
  
  // Close the browser window
  closeWindow(): void {
    window.close();
  }
}
