import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  standalone: false,
  selector: 'app-customer',
  templateUrl: './customer.component.html',
  styleUrls: ['./customer.component.css']
})
export class CustomerComponent implements OnInit {
  // Local model for the customer form
  customer = { name: '', email: '', phone: '', address: '' };

  // Store the ID of the created customer after submission
  createdCustomerId?: number;

  // Flag to prevent duplicate submissions
  submitting = false;

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    // Initialize component state
    this.createdCustomerId = undefined;
  }

  /**
   * Reset the form and local customer model.
   * If a template NgForm is provided, also clears validation state.
   */
  resetForm(form?: NgForm) {
    this.customer = { name: '', email: '', phone: '', address: '' };
    if (form) {
      form.resetForm();
    }
  }

  /**
   * Add a new customer.
   * Performs:
   * - basic client-side validation
   * - avoids duplicate submissions
   * - robust error handling, including duplicate email checks
   */
  addCustomer(form?: NgForm) {
    // Basic validation: name and email required
    if (!this.customer.name?.trim() || !this.customer.email?.trim()) {
      Swal.fire('Validation', 'Name and email are required.', 'warning');
      return;
    }

    if (this.submitting) {
      return; // Prevent duplicate clicks
    }
    this.submitting = true;

    // Send POST request to backend to create customer
    this.http.post<any>('http://localhost:8080/api/customers', this.customer)
      .subscribe({
        next: (res) => {
          this.submitting = false;

          // If backend returns an ID, show success and navigate
          if (res && res.id) {
            this.createdCustomerId = res.id;

            Swal.fire({
              icon: 'success',
              title: 'Customer Created',
              text: `Customer created with ID: ${res.id}`,
              confirmButtonColor: '#3085d6'
            }).then(() => {
              this.resetForm(form);
              this.router.navigate(['/manager'], { queryParams: { customerId: res.id } });
            });
            return;
          }

          // Handle backend response without ID
          const msg = (res && (res.message || res.error)) || 'Customer created (server returned unexpected response).';
          Swal.fire('Success', msg, 'success').then(() => {
            this.resetForm(form);
            this.router.navigate(['/manager']);
          });
        },
        error: (err) => {
          this.submitting = false;
          console.error('Create customer error:', err);

          // Extract server error info
          const status = err?.status;
          const serverMsg = err?.error?.message || err?.error || '';

          // Detect duplicate email errors
          const isDuplicate =
            status === 400 ||
            status === 409 ||
            status === 422 ||
            (/email/i.test(serverMsg) && /exist|already|duplicate/i.test(serverMsg));

          if (isDuplicate) {
            Swal.fire({
              icon: 'error',
              title: 'Email Already Exists',
              text: serverMsg && typeof serverMsg === 'string'
                ? serverMsg
                : 'The entered email is already registered. Please use another email.',
              confirmButtonColor: '#d33'
            });
          } else {
            // Generic error handling
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: serverMsg && typeof serverMsg === 'string'
                ? serverMsg
                : 'An error occurred while creating the customer.',
              confirmButtonColor: '#d33'
            });
          }
        }
      });
  }

  /** Navigate to manager dashboard */
  home() {
    this.router.navigate(['/manager']);
  }

  /** Navigate to customer history page */
  viewHistory() {
    this.router.navigate(['/customer-history']);
  }
}
