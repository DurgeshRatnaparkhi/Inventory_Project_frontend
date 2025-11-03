import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AuditLog } from '../../models/audit-log.model';
import { AuditLogService } from '../../services/audit-log.service';
import Swal from 'sweetalert2';
 
@Component({
  selector: 'app-audit-log',
  templateUrl: './audit-log.component.html',
  styleUrls: ['./audit-log.component.css'],
  standalone: false, // Keep this false as per project setup
  providers: [DatePipe] // Inject DatePipe for date formatting
})
export class AuditLogComponent implements OnInit {
 
  /** All audit logs fetched from backend */
  auditLogs: AuditLog[] = [];
 
  /** Filtered logs after applying search or date filters */
  filteredLogs: AuditLog[] = [];
 
  /** Logs currently displayed on the current page */
  paginatedLogs: AuditLog[] = [];
 
  /** Loading indicator while fetching data */
  loading: boolean = false;
 
  /** Error message to show if API fails */
  error: string = '';
 
  // ✅ Pagination variables
  currentPage = 1;   // Current page number
  pageSize = 10;     // Number of items per page
  totalPages = 1;    // Total pages returned from backend
 
  // For "jump to page" input
  jumpPage: number | null = null;
 
  // ✅ Search and Date Filter fields
  searchQuery: string = '';     // Text search input
  fromDate: string | null = null; // Start date filter
  toDate: string | null = null;   // End date filter
 
  constructor(
    private auditLogService: AuditLogService,
    private datePipe: DatePipe
  ) {}
 
  /**
   * Get the page range around the current page for truncated pagination
   * Returns [current-1, current, current+1] clamped to bounds
   */
  getPageRange(): number[] {
    const range = [];
    const start = Math.max(1, this.currentPage - 1);
    const end = Math.min(this.totalPages, this.currentPage + 1);
    for (let i = start; i <= end; i++) {
      range.push(i);
    }
    return range;
  }
 
  /** Lifecycle hook: load audit logs on component initialization */
  ngOnInit(): void {
    this.fetchAuditLogs();
  }
 
  /** Fetch all audit logs from the backend API by fetching all pages */
  fetchAuditLogs() {
    this.loading = true; // Start loading spinner
    this.auditLogs = [];
    this.fetchPage(0);
  }
 
  /** Recursively fetch pages until all data is loaded */
  fetchPage(page: number) {
    this.auditLogService.getMyWarehouseLogsPaged(page, this.pageSize).subscribe({
      next: (data) => {
        if (data && Array.isArray(data.content) && data.content.length > 0) {
          // Append the current page's data
          this.auditLogs = this.auditLogs.concat(data.content);
          // Fetch the next page
          this.fetchPage(page + 1);
        } else {
          // No more data, apply filters and update pagination
          this.applyFilters();
          this.loading = false;
        }
      },
      error: (err) => {
        console.error('Error fetching audit logs page:', page, err);
        // If error on first page, show error; otherwise, proceed with what we have
        if (page === 0) {
          this.error = 'Failed to load audit logs';
          Swal.fire('❌ Error', 'Failed to load audit logs', 'error');
        } else {
          this.applyFilters();
        }
        this.loading = false;
      }
    });
  }
 
  /** Apply search and date filters to the audit logs */
  applyFilters() {
    let filtered = [...this.auditLogs];
 
    // Apply search query filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(log =>
        (log.entityName && log.entityName.toLowerCase().includes(query)) ||
        (log.action && log.action.toLowerCase().includes(query)) ||
        (log.username && log.username.toLowerCase().includes(query)) ||
        (log.productName && log.productName.toLowerCase().includes(query)) ||
        (log.warehouseName && log.warehouseName.toLowerCase().includes(query))
      );
    }
 
    // Apply date filters
    if (this.fromDate) {
      const fromDate = new Date(this.fromDate);
      filtered = filtered.filter(log => new Date(log.timestamp) >= fromDate);
    }
 
    if (this.toDate) {
      const toDate = new Date(this.toDate);
      filtered = filtered.filter(log => new Date(log.timestamp) <= toDate);
    }
 
    this.filteredLogs = filtered;
    this.updatePagination();
  }
 
  /** Update pagination based on filtered logs */
  updatePagination() {
    this.totalPages = Math.ceil(this.filteredLogs.length / this.pageSize);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedLogs = this.filteredLogs.slice(start, end);
  }
 
  /** Perform search with current filters */
  searchLogs() {
    this.currentPage = 1; // Reset to first page
    this.applyFilters();
  }
 
  /** Reset all filters and reload logs */
  resetFilters() {
    this.searchQuery = '';
    this.fromDate = null;
    this.toDate = null;
    this.currentPage = 1;
    this.fetchAuditLogs();
  }
 
  /** Go to next page in pagination */
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }
 
  /** Go to previous page in pagination */
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }
 
  /** Go to specific page number */
  goToPage(pageNum: number) {
    if (pageNum >= 1 && pageNum <= this.totalPages) {
      this.currentPage = pageNum;
      this.updatePagination();
    }
  }
 
  /** Jump to page from input box */
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.currentPage = this.jumpPage;
      this.updatePagination();
      this.jumpPage = null; // clear input
    } else {
      Swal.fire('⚠️ Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }
 
  /** Close the browser window (used when opened as popup) */
  closeWindow(): void {
    window.close();
  }
 
  /** Format date to a readable string using Angular's DatePipe */
  formatDate(date: string): string {
    return this.datePipe.transform(date, 'medium') || '';
  }
}
