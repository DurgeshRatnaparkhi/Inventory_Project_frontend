import { Component, OnInit } from '@angular/core';
import { Supplier } from '../../models/Supplier.Model';
import { SupplierService } from '../../services/supplier.service';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

// ✅ Interface for supplier history with proper data structure
interface SupplierHistory {
  id: number;
  supplierId: number;
  action: string;
  oldData: Supplier | null;
  newData: Supplier | null;
  changedBy: string;
  changedAt: string;
}

@Component({
  selector: 'app-supplierlist',
  templateUrl: './supplierlist.component.html',
  styleUrls: ['./supplierlist.component.css'],
  imports: [CommonModule, FormsModule]
})
export class SupplierlistComponent implements OnInit {

  /** ✅ List of all suppliers fetched from API */
  suppliers: Supplier[] = [];

  /** ✅ List of suppliers for the current page (pagination) */
  paginatedSuppliers: Supplier[] = [];

  /** ✅ Search text entered by the user */
  searchTerm = '';

  /** ✅ Flag for showing loader while fetching data */
  isLoading = false;

  // ============================
  // 📄 Pagination variables
  // ============================
  page = 0;          // Current page index
  size = 10;         // Number of records per page
  totalPages = 0;    // Total pages returned by backend

  // 🔹 For jump-to-page input field
  jumpPage: number | null = null;

  // ============================
  // 🕒 Supplier History Pagination
  // ============================
  historyPage = 0;
  historySize = 15;
  historyTotalPages = 0;
  historyJumpPage: number | null = null;

  // ✅ Flags and storage for supplier history table
  showAllHistory: boolean = false;
  allSupplierHistory: SupplierHistory[] = [];
  historyLoading = false;

  constructor(
    private supplierService: SupplierService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // 🔹 Fetch supplier list when the component loads
    this.loadSuppliers();
  }

  /**
   * 🔹 Fetch all suppliers from backend with pagination and search filter
   */
  loadSuppliers() {
    this.isLoading = true;
    this.supplierService.getSuppliersPaged(this.page, this.size, this.searchTerm).subscribe({
      next: (data) => {
        // ✅ Update supplier list and pagination details
        this.suppliers = data.content ?? [];
        this.paginatedSuppliers = data.content ?? [];
        this.totalPages = data.totalPages ?? 0;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching suppliers:', err);
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load suppliers', 'error');
      }
    });
  }

  /**
   * 🔍 Search suppliers locally (instant filter)
   * or re-fetch from backend (if large data)
   */
  filterSuppliers() {
    const term = this.searchTerm.trim().toLowerCase();

    // If input is empty → reload original data
    if (!term) {
      this.page = 0;
      this.loadSuppliers();
      return;
    }

    // 🔹 Local filtering (for small datasets)
    this.paginatedSuppliers = this.suppliers.filter(supplier =>
      supplier.name.toLowerCase().includes(term) ||
      (supplier.contact && supplier.contact.toLowerCase().includes(term)) ||
      (supplier.email && supplier.email.toLowerCase().includes(term)) ||
      (supplier.phone && supplier.phone.toLowerCase().includes(term))
    );
  }

  /**
   * 🔍 When user types in the search box, reset to first page and reload
   */
  onSearchChange() {
    this.page = 0;
    this.loadSuppliers();
  }

  // ============================
  // 📄 Pagination Controls
  // ============================

  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.loadSuppliers();
    }
  }

  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadSuppliers();
    }
  }

  goToPage(pageNum: number) {
    this.page = pageNum;
    this.loadSuppliers();
  }

  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.page = this.jumpPage - 1;
      this.loadSuppliers();
      this.jumpPage = null;
    } else {
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }

  /**
   * ❌ Delete a supplier with confirmation popup
   */
  deleteSupplier(supplier: Supplier) {
    Swal.fire({
      title: 'Are you sure?',
      text: `Delete supplier "${supplier.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed && supplier.id) {
        this.supplierService.deleteSupplier(supplier.id).subscribe({
          next: () => {
            Swal.fire('Deleted!', 'Supplier deleted successfully.', 'success');
            this.loadSuppliers();
          },
          error: (err) => {
            console.error('Error deleting supplier:', err);
            Swal.fire('Error', 'Failed to delete supplier', 'error');
          }
        });
      }
    });
  }

  /**
   * ✏️ Edit supplier — navigate to edit form
   */
  editSupplier(supplier: Supplier) {
    this.router.navigate(['/suppliers/edit', supplier.id]);
  }

  /**
   * ➕ Add a new supplier — navigate to supplier form
   */
  addSupplier() {
    this.router.navigate(['/supplier-form']);
  }

  /**
   * 🕒 Load supplier history from backend with pagination
   */
  loadAllSupplierHistory() {
    this.historyLoading = true;
    this.supplierService.getSupplierHistoryPaged(this.historyPage, this.historySize).subscribe({
      next: (data: any) => {
        this.allSupplierHistory = data.content.map((h: any) => ({
          id: h.id,
          supplierId: h.supplierId,
          action: h.action,
          changedBy: h.changedBy ?? 'Unknown',
          changedAt: h.changedAt,
          newData: h.newData ? JSON.parse(h.newData) : null,
          oldData: h.oldData ? JSON.parse(h.oldData) : null
        }));
        this.historyTotalPages = data.totalPages ?? 0;
        this.historyLoading = false;
        this.showAllHistory = true;
      },
      error: (err: any) => {
        console.error('Error fetching supplier history:', err);
        this.historyLoading = false;
        Swal.fire('Error', 'Failed to load supplier history', 'error');
      }
    });
  }

  // ============================
  // 🕒 Supplier History Pagination
  // ============================

  historyPrevPage() {
    if (this.historyPage > 0) {
      this.historyPage--;
      this.loadAllSupplierHistory();
    }
  }

  historyNextPage() {
    if (this.historyPage < this.historyTotalPages - 1) {
      this.historyPage++;
      this.loadAllSupplierHistory();
    }
  }

  historyGoToPage(pageNum: number) {
    this.historyPage = pageNum;
    this.loadAllSupplierHistory();
  }

  historyJumpToPage() {
    if (this.historyJumpPage && this.historyJumpPage >= 1 && this.historyJumpPage <= this.historyTotalPages) {
      this.historyPage = this.historyJumpPage - 1;
      this.loadAllSupplierHistory();
      this.historyJumpPage = null;
    } else {
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.historyTotalPages}`, 'warning');
    }
  }

  /**
   * 🔙 Close the supplier history view
   */
  closeAllHistory() {
    this.showAllHistory = false;
    this.historyPage = 0;
    this.historyJumpPage = null;
  }
}
