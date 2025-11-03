import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { SupplierHistoryService } from '../../services/supplier-history.service';
import { SupplierHistory } from '../../models/supplier-history.model';

@Component({
  selector: 'app-supplier-history',
  standalone: false,
  templateUrl: './supplier-history.component.html',
  styleUrls: ['./supplier-history.component.css']
})
export class SupplierHistoryComponent implements OnInit {
  
  // ✅ Array to hold supplier history data
  history: SupplierHistory[] = [];

  // ✅ Loading & error state variables
  loading = false;
  error = '';

  // ✅ Pagination variables
  page = 0; // current page index
  size = 10; // number of records per page
  totalPages = 0; // total pages returned from backend

  // 🔹 Variable used for "jump to page" input
  jumpPage: number | null = null;

  constructor(private historyService: SupplierHistoryService) {}

  ngOnInit(): void {
    // 🔹 Load supplier history when component initializes
    this.fetchHistory();
  }

  /**
   * 🔹 Fetch supplier history data from backend
   * Handles loading spinner, success, and error states.
   */
  fetchHistory(): void {
    this.loading = true;
    this.error = '';

    this.historyService.getAllHistoryPaged(this.page, this.size).subscribe({
      next: (data: any) => {
        // ✅ Assign API response data
        this.history = data.content;
        this.totalPages = data.totalPages;
        this.loading = false;
      },
      error: (err: any) => {
        // ❌ Handle API error
        console.error('Failed to load history:', err);
        this.error = 'Failed to load history';
        this.loading = false;
      }
    });
  }

  /**
   * ⏮ Go to previous page if not on the first page
   */
  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.fetchHistory();
    }
  }

  /**
   * ⏭ Go to next page if not on the last page
   */
  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.fetchHistory();
    }
  }

  /**
   * ⏩ Navigate to a specific page number
   */
  goToPage(pageNum: number) {
    this.page = pageNum;
    this.fetchHistory();
  }

  /**
   * 🔢 Jump to a page entered by the user
   * If the number is invalid, shows an alert.
   */
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.page = this.jumpPage - 1;
      this.fetchHistory();
      this.jumpPage = null; // Clear the input after jumping
    } else {
      // ⚠️ Show warning if page number is invalid
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }

  /**
   * 🧩 Utility function: formats JSON string into a readable key-value format.
   * Skips 'id' and 'email' fields for cleaner display.
   */
  prettyJson(data: string | null | undefined): string {
    if (!data) return '-';

    try {
      const obj = JSON.parse(data);
      const lines: string[] = [];

      function formatObject(o: any, indent = '') {
        for (const [key, value] of Object.entries(o)) {
          // Skip fields 'id' and 'email'
          if (key === 'id' || key === 'email') {
            continue;
          }

          // Recursively format nested objects
          if (typeof value === 'object' && value !== null) {
            lines.push(`${indent}${key}:`);
            formatObject(value, indent + '  ');
          } else {
            lines.push(`${indent}${key}: ${value}`);
          }
        }
      }

      formatObject(obj);
      return lines.join('\n');
    } catch {
      // Return original data if JSON parsing fails
      return data;
    }
  }
}
