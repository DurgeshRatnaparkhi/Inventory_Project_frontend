import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Supplier } from '../../models/Supplier.Model';
import { SupplierService } from '../../services/supplier.service';
import Swal from 'sweetalert2';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-supplier-form',
  standalone: false,
  templateUrl: './supplier-form.component.html',
  styleUrls: ['./supplier-form.component.css']
})
export class SupplierFormComponent implements OnInit {

  // EventEmitter to notify parent component that a supplier was saved
  @Output() supplierSaved = new EventEmitter<void>();

  // Supplier model bound to form inputs
  supplier: Supplier = {
    name: '',
    contact: '',
    email: '',
    phone: ''
  };

  // UI messages
  successMessage = '';
  errorMessage = '';
  
  // Flags to track form mode and submission
  editMode = false;
  formSubmitted = false;

  constructor(
    private supplierService: SupplierService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Check if route has supplier ID to enable edit mode
    const supplierId = this.route.snapshot.paramMap.get('id');
    if (supplierId) {
      this.editMode = true;
      this.supplierService.getSupplierById(+supplierId).subscribe({
        next: (supplier) => {
          this.supplier = supplier; // Populate form with existing supplier
        },
        error: (err) => console.error('Error fetching supplier:', err)
      });
    }
  }

  /** Reset form and model */
  resetForm(form?: NgForm) {
    this.supplier = { name: '', contact: '', email: '', phone: '' };
    this.editMode = false;
    this.formSubmitted = false;
    if (form) {
      form.resetForm();
    }
  }

  /** Submit form handler */
  onSubmit(form: NgForm) {
    this.formSubmitted = true;
    console.log('Supplier being sent:', this.supplier);

    if (form.valid) {
      if (this.editMode && this.supplier.id) {
        // Update existing supplier
        this.supplierService.updateSupplier(this.supplier.id, this.supplier).subscribe({
          next: () => this.handleSuccess(form),
          error: (err) => this.handleHttpError(err)
        });
      } else {
        // Create new supplier
        this.supplierService.createSupplier(this.supplier).subscribe({
          next: () => this.handleSuccess(form),
          error: (err) => this.handleHttpError(err)
        });
      }
    }
  }

  /** Handle successful create/update */
  private handleSuccess(form: NgForm) {
    this.successMessage = '';
    this.errorMessage = '';
    this.resetForm(form); // Clear form
    this.supplierSaved.emit(); // Notify parent

    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Supplier saved successfully',
      confirmButtonText: 'OK',
    });

    this.supplierList(); // Navigate to supplier list
  }

  /** Navigate to supplier list page */
  supplierList() {
    this.router.navigate(['/suppliers']);
  }

  /** Handle errors from HTTP requests */
  private handleHttpError(err: any) {
    console.error('Error response:', err);

    // Check for email conflicts
    if ((err.status === 400 && err.error === 'Email already exists!') || err.status === 409) {
      Swal.fire({
        icon: 'error',
        title: 'Email already exists',
        text: 'Please use a different email address',
        confirmButtonText: 'OK'
      });
    } else {
      // Generic error
      Swal.fire({
        icon: 'error',
        title: 'Error creating supplier',
        text: 'Something went wrong while creating supplier. Please try again.',
        confirmButtonText: 'OK'
      });
    }
  }

  /** Set error message for UI display */
  private handleError(message: string) {
    this.errorMessage = message;
    this.successMessage = '';
  }

  /** Navigate to supplier history page */
  goToHistory() {
    this.router.navigate(['/suppliers/history']);
  }

  
}
