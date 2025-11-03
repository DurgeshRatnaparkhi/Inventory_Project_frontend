import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Warehouse } from '../../../models/warehouse';
import { WarehouseService } from '../../../services/warehouse.service';
import Swal from 'sweetalert2'; // Import SweetAlert2 for pop-up alerts

@Component({
  selector: 'app-update-warehouse',
  standalone: false,
  templateUrl: './update-warehouse.component.html',
  styleUrl: './update-warehouse.component.css' // ✅ Should be 'styleUrls', but keeping as requested
})
export class UpdateWarehouseComponent {

  // Store the ID of the warehouse to be updated
  id: number = 0;

  // Create a warehouse object to bind data in the form
  warehouse: Warehouse = new Warehouse();

  // Variables for displaying success or error messages
  successMessage: string = '';
  errorMessage: string = '';

  // Inject necessary services: WarehouseService, ActivatedRoute for route params, and Router for navigation
  constructor(
    private warehouseService: WarehouseService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  // Lifecycle hook runs when the component initializes
  ngOnInit(): void {
    // Extract warehouse ID from the route parameters (e.g., /update-warehouse/:id)
    this.id = this.route.snapshot.params['id'];

    // Fetch the warehouse details by ID to pre-fill the update form
    this.warehouseService.getWarehouseById(this.id).subscribe({
      next: (data) => {
        // Assign the fetched data to the warehouse object
        this.warehouse = data;
      },
      error: () => {
        // Show error message if fetching fails
        this.errorMessage = "Failed to load warehouse data.";
        setTimeout(() => this.errorMessage = '', 3000); // Clear after 3 seconds
      }
    });
  }

  // Function to update the warehouse details
  updateWarehouse() {
    // Call the service method to update warehouse data on the backend
    this.warehouseService.updateWarehouse(this.id, this.warehouse).subscribe({
      next: () => {
        // Show success alert on successful update
        Swal.fire('✅ Success', 'Warehouse updated successfully!', 'success');
        this.errorMessage = '';

        // Redirect back to the warehouse list page after a short delay
        setTimeout(() => {
          this.router.navigate(['/get-warehouse']);
        }, 500);
      },
      error: () => {
        // Show error alert if the update fails
        this.errorMessage = "Error updating warehouse.";
        this.successMessage = '';
        Swal.fire('❌ Error', 'Error updating warehouse.', 'error');

        // Automatically clear the error message after 3 seconds
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  // Called when the user submits the update form
  Submit() {
    this.updateWarehouse(); // Triggers the update logic
  }

  // Cancel button handler — navigates back to the warehouse list without saving
  cancel() {
    this.router.navigate(['/get-warehouse']);
  }
}
