import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { CustomerService } from '../../../services/customer.service';

@Component({
  standalone: false, // part of a module, not standalone
  selector: 'app-customer',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css'],
  providers: [DatePipe] // DatePipe provided for formatting dates
})
export class CustomerListComponent implements OnInit {
  /** Full list of customers from backend */
  customers: any[] = [];

  /** Current paginated data */
  paginatedCustomers: any[] = [];

  /** Pagination variables */
  page = 0;          // Current page (0-based)
  size = 10;         // Items per page
  totalPages = 0;    // Total pages

  /** Jump-to-page input */
  jumpPage: number | null = null;

  constructor(
    private customerService: CustomerService,
    private datePipe: DatePipe
  ) {}

  /** Angular lifecycle hook */
  ngOnInit(): void {
    this.loadCustomers(); // Load customers on init
  }

  /** ✅ Load customers from backend and sort descending by ID */
  loadCustomers() {
    this.customerService.getCustomers().subscribe(data => {
      this.customers = data.sort((a, b) => b.id - a.id);
      this.page = 0; // Reset to first page
      this.totalPages = Math.ceil(data.length / this.size);
      this.updatePaginatedData();
    });
  }

  /** ✅ Open modal to add a new customer */
  addCustomer() {
    Swal.fire({
      title: 'Add Customer',
      html:
        `<input id="swal-name" class="swal2-input" placeholder="Name">
         <input id="swal-email" class="swal2-input" placeholder="Email">
         <input id="swal-phone" class="swal2-input" placeholder="Phone">
         <input id="swal-address" class="swal2-input" placeholder="Address">`,
      focusConfirm: false,
      showCancelButton: true,
      preConfirm: () => {
        // Gather input values
        return {
          name: (document.getElementById('swal-name') as HTMLInputElement).value,
          email: (document.getElementById('swal-email') as HTMLInputElement).value,
          phone: (document.getElementById('swal-phone') as HTMLInputElement).value,
          address: (document.getElementById('swal-address') as HTMLInputElement).value
        };
      }
    }).then(result => {
      if (result.isConfirmed && result.value) {
        // Call service to add customer
        this.customerService.addCustomer(result.value).subscribe(() => {
          Swal.fire('Added!', 'Customer added successfully.', 'success');
          this.loadCustomers(); // Reload to show new customer on top
        });
      }
    });
  }

  /** ✅ Edit an existing customer */
  editCustomer(customer: any) {
    Swal.fire({
      title: 'Edit Customer',
      html:
        `<input id="swal-name" class="swal2-input" placeholder="Name" value="${customer.name}">
         <input id="swal-email" class="swal2-input" placeholder="Email" value="${customer.email}">
         <input id="swal-phone" class="swal2-input" placeholder="Phone" value="${customer.phone}">
         <input id="swal-address" class="swal2-input" placeholder="Address" value="${customer.address}">`,
      focusConfirm: false,
      showCancelButton: true,
      preConfirm: () => {
        return {
          name: (document.getElementById('swal-name') as HTMLInputElement).value,
          email: (document.getElementById('swal-email') as HTMLInputElement).value,
          phone: (document.getElementById('swal-phone') as HTMLInputElement).value,
          address: (document.getElementById('swal-address') as HTMLInputElement).value
        };
      }
    }).then(result => {
      if (result.isConfirmed && result.value) {
        const updatedCustomer = { ...customer, ...result.value };
        this.customerService.updateCustomer(customer.id, updatedCustomer).subscribe(() => {
          Swal.fire('Updated!', 'Customer updated successfully.', 'success');
          this.loadCustomers();
        });
      }
    });
  }

  /** ✅ Delete a customer */
  deleteCustomer(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.customerService.deleteCustomer(id).subscribe(() => {
          Swal.fire('Deleted!', 'Customer has been deleted.', 'success');
          this.loadCustomers(); // Refresh list
        });
      }
    });
  }

  /** ✅ Update the current paginated data */
  private updatePaginatedData(): void {
    const start = this.page * this.size;
    const end = start + this.size;
    this.paginatedCustomers = this.customers.slice(start, end);
  }

  /** Pagination controls */
  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.updatePaginatedData();
    }
  }

  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.updatePaginatedData();
    }
  }

  goToPage(pageNum: number) {
    if (pageNum >= 0 && pageNum < this.totalPages) {
      this.page = pageNum;
      this.updatePaginatedData();
    }
  }

  /** 🔎 Jump to page by input */
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.page = this.jumpPage - 1; // pages are 0-based
      this.updatePaginatedData();
      this.jumpPage = null; // clear input
    } else {
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }

  /** Close browser window */
  closeWindow(): void {
    window.close();
  }

  /** Format date using DatePipe */
  formatDate(dateStr: string): string {
    return this.datePipe.transform(dateStr, 'dd/MM/yyyy') || '';
  }
}
