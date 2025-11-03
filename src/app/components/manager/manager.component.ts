import { Component, OnInit } from '@angular/core';
import { WarehouseService } from '../../services/warehouse.service';
import { Warehouse } from '../../models/warehouse';
import { AuthService } from '../../services/auth.service';
import { StockService } from '../../services/stock.service';
import { Stock } from '../../models/stock.model';
import { Router } from '@angular/router';

@Component({
  standalone: false,
  selector: 'app-manager',
  templateUrl: './manager.component.html',
  styleUrls: ['./manager.component.css']
})
export class ManagerComponent implements OnInit {
  warehouses: Warehouse[] = [];           // ✅ All warehouses assigned to manager
  filteredWarehouses: Warehouse[] = [];   // ✅ Filtered warehouses for search
  searchTerm: string = '';                // ✅ Search input
  loading = false;                        // ✅ Loader flag
  showMessage = false;                     // ✅ Flag to show no warehouses message
  message = '';                            // ✅ Message when no warehouses
  errorMessage = '';                       // ✅ Error message

  selectedWarehouse?: Warehouse;           // ✅ Currently selected warehouse for showing stock
  userName: string = "";                   // ✅ Manager's name

  constructor(
    private warehouseService: WarehouseService,
    private authService: AuthService,
    private stockService: StockService,
    private router: Router
  ) {}

  /**
   * Component initialization
   * - Load warehouses for the manager
   * - Subscribe to current user to get manager name
   */
  ngOnInit(): void {
    this.loadWarehousesForManager();

    this.authService.getCurrentUser$().subscribe({
      next: (user) => {
        this.userName = user?.name || 'Manager'; // null-safe fallback
      },
      error: (err) => {
        console.error('Failed to fetch user:', err);
        this.userName = 'Manager';
      }
    });
  }

  /**
   * Fetch warehouses assigned to the current manager
   */
  loadWarehousesForManager() {
    this.loading = true;
    this.warehouseService.getMyWarehouses().subscribe({
      next: (data: any) => {
        console.log('Warehouses from backend:', data);
        // Add showStock flag to each warehouse for UI control
        this.warehouses = data.content.map((w: Warehouse) => ({ ...w, showStock: false }));
        this.filteredWarehouses = [...this.warehouses];

        this.showMessage = data.content.length === 0;
        if (this.showMessage) this.message = 'No warehouse assigned to you.';

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Failed to load warehouses.';
        this.loading = false;
      }
    });
  }

  /**
   * Filter warehouses based on search term
   */
  filterWarehouses() {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) {
      this.filteredWarehouses = [...this.warehouses];
    } else {
      this.filteredWarehouses = this.warehouses.filter(
        w =>
          w.name.toLowerCase().includes(q) ||
          w.code.toLowerCase().includes(q) ||
          w.city.toLowerCase().includes(q) ||
          w.state.toLowerCase().includes(q)
      );
    }
  }

  /**
   * Show stock details for a selected warehouse
   * - Loads stock only if not already loaded
   */
  showStockForWarehouse(warehouse: Warehouse) {
    this.selectedWarehouse = warehouse;

    if (!warehouse.stockEntries && warehouse.id != null) {
      this.stockService.getProductsByWarehouse(warehouse.id).subscribe({
        next: (stockData: Stock[]) => {
          // Map backend stock data to UI-friendly structure
          warehouse.stockEntries = stockData.map(s => ({
            id: s.id,
            productName: s.productName,
            quantity: s.warehouseQuantity,
            price: s.price,
            sku: s.sku,
            availableStock: s.availableStock
          }));
        },
        error: (err) => {
          console.error(err);
          warehouse.stockEntries = [];
        }
      });
    }
  }

  /**
   * Hide currently displayed stock
   */
  hideStock() {
    this.selectedWarehouse = undefined;
  }

  /**
   * Logout current manager
   */
  logout(): void {
    this.authService.logout();
  }

  /**
   * Navigate to customer list page
   */
  customerList() {
    this.router.navigate(['/customers-list']);
  }
}
