import { Component } from '@angular/core';
import { Warehouse } from '../../../models/warehouse';
import { WarehouseService } from '../../../services/warehouse.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2'; // ✅ Import SweetAlert2 for alert popups

@Component({
  selector: 'app-create-warehouse',
  standalone: false,
  templateUrl: './create-warehouse.component.html',
  styleUrl: './create-warehouse.component.css'
})
export class CreateWarehouseComponent {

  // 🔹 Model object that binds to the warehouse form
  warehouse: Warehouse = new Warehouse();

  // 🔹 Optional messages for user feedback
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private warehouseService: WarehouseService, // Service to handle warehouse API calls
    private router: Router                     // Router for navigation after creation
  ) {}

  /**
   * ✅ Creates a new warehouse entry in the system.
   * - Ensures no ID is sent (since this is for creation, not update).
   * - Calls API using WarehouseService.
   * - Displays alerts and navigates after success/failure.
   */
  saveWarehouse() {
    // Remove `id` field if present — backend usually auto-generates it
    delete this.warehouse.id;

    // Call service method to create warehouse
    this.warehouseService.createWarehouse(this.warehouse).subscribe({
      next: () => {
        // 🟢 Success Alert using SweetAlert2
        Swal.fire('✅ Success', 'Warehouse created successfully!', 'success');
        this.errorMessage = '';

        // After short delay, navigate to warehouse list page
        setTimeout(() => {
          this.router.navigate(['/get-warehouse']);
        }, 500);
      },
      error: () => {
        // 🔴 Error case — show error message and alert
        this.errorMessage = "Failed to create warehouse.";
        this.successMessage = '';

        Swal.fire('❌ Error', 'Failed to create warehouse.', 'error');

        // Auto-hide error message after 3 seconds
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  /**
   * 🔹 Triggered when user submits the form.
   * Simply calls the saveWarehouse() method.
   */
  Submit() {
    this.saveWarehouse();
  }

  /**
   * 🔹 Cancels creation and navigates back to warehouse list.
   */
  cancel() {
    this.router.navigate(['/get-warehouse']);
  }
}
