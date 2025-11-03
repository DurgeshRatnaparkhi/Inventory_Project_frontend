import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Stock } from '../../models/stock.model';
import { StockService } from '../../services/stock.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-stock',
  standalone: false,
  templateUrl: './stock.component.html',
  styleUrls: ['./stock.component.css']
})
export class StockComponent implements OnInit {

  // Array to hold stock items for the selected warehouse
  stockList: Stock[] = [];

  // ID of the warehouse from route params
  warehouseId!: number;

  // Loading indicator for UI feedback
  loading = false;

  // Error message to display in case of failure
  errorMessage = '';

  constructor(
    private stockService: StockService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Get warehouse ID from route
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.warehouseId = +id;
        this.fetchStock();
      } else {
        console.error('❌ Warehouse ID missing in route');
      }
    });
  }

  /**
   * Fetch the stock items for the selected warehouse
   */
  fetchStock(): void {
    this.loading = true; // Show loading spinner in UI
    this.stockService.getProductsByWarehouse(this.warehouseId).subscribe({
      next: (res: Stock[]) => {
        console.log("📦 Response from API:", res);
        this.stockList = res; // Populate stock list
        this.loading = false; // Hide loading spinner
      },
      error: (err: any) => {
        console.error(err);
        this.errorMessage = 'Failed to load stock data.'; // Show error message in UI
        this.loading = false; // Hide loading spinner
      }
    });
  }

  /** 🔹 Update stock quantity using popup (SweetAlert2) */
  updateStockQuantity(stock: Stock): void {
  Swal.fire({
    title: `Update Quantity for ${stock.productName}`,
    input: 'number',
    inputLabel: 'Enter new stock quantity',
    inputValue: stock.warehouseQuantity,
    inputAttributes: { min: '0' },
    showCancelButton: true,
    confirmButtonText: 'Update',
    cancelButtonText: 'Cancel',
    inputValidator: (value) => {
      if (!value || +value < 0) {
        return 'Please enter a valid non-negative quantity';
      }
      return null;
    }
  }).then(result => {
    if (result.isConfirmed) {
      const newQty = Number(result.value);

      // ✅ FIX: send full request object as backend expects
      const payload = {
        productId: stock.productId,
        warehouseId: stock.warehouseId,
        quantity: newQty
      };

      this.stockService.updateStock(stock.id, payload).subscribe({
        next: () => {
          Swal.fire('✅ Updated', 'Stock quantity updated successfully.', 'success');
          this.fetchStock(); // Refresh warehouse stock list
        },
        error: (err) => {
          console.error('❌ Error updating stock:', err);
          Swal.fire('❌ Error', 'Failed to update stock quantity.', 'error');
        }
      });
    }
  });
}


  /** 🔹 Delete stock item */
  deleteStockItem(stock: Stock): void {
    Swal.fire({
      title: `Delete ${stock.productName}?`,
      text: 'This will remove the stock record and update product availability.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    }).then(result => {
      if (result.isConfirmed) {
        this.stockService.deleteStock(stock.id).subscribe({
          next: () => {
            Swal.fire('🗑️ Deleted!', 'Stock entry deleted successfully.', 'success');
            this.fetchStock(); // Refresh table after delete
          },
          error: (err) => {
            console.error('❌ Error deleting stock:', err);
            Swal.fire('❌ Error', 'Failed to delete stock item.', 'error');
          }
        });
      }
    });
  }
}
