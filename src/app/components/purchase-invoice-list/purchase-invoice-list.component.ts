import { Component, OnInit } from '@angular/core';
import { PurchaseInvoiceService } from '../../services/purchase-invoice.service';
import { PurchaseInvoice } from '../../models/purchase-invoice/purchase-invoice.module';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-purchase-invoice-list',
  standalone: false,
  templateUrl: './purchase-invoice-list.component.html'
})
export class PurchaseInvoiceListComponent implements OnInit {
  invoices: PurchaseInvoice[] = [];
  page = 0;
  size = 10;
  totalPages = 0;
  pages: number[] = [];
  searchTerm: string = ''; 
  jumpPage: number | null = null;

  constructor(private service: PurchaseInvoiceService) {}

  ngOnInit() {
    this.loadInvoices();
  }

  /**
   * Fetch invoices with pagination and search
   */
  loadInvoices() {
    this.service.getInvoicesPaged(this.page, this.size, this.searchTerm).subscribe({
      next: (res) => {
        this.invoices = res.content;
        this.totalPages = res.totalPages;
        this.pages = Array.from({ length: this.totalPages }, (_, i) => i);
      },
      error: (err) => {
        console.error('Error fetching invoices:', err);
      }
    });
  }

  /**
   * search invoicves by term
   */
  onSearchChange() {
    this.page = 0;
    this.loadInvoices();
  }
// Navigate to specific page
  /** Go to next page */
  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadInvoices();
    }
  }

  /** Go to previous page */
  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.loadInvoices();
    }
  }

  /** Go to selected page (0-based index) */
  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.page = page;
      this.loadInvoices();
    }
  }

  /** Jump to page entered in input (1-based to 0-based conversion) */
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.page = this.jumpPage - 1; // Convert 1 based to 0 based
      this.loadInvoices();
      this.jumpPage = null; // Clear input after jump
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Invalid Page',
        text: `Please enter a page number between 1 and ${this.totalPages}.`,
      });
    }
  }

  /**
   * Download invoice as PDF
   */
  downloadPdf(invoice: PurchaseInvoice) {
    Swal.fire({
      title: 'Generating PDF...',
      text: 'Please wait while the invoice is being prepared.',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    this.service.downloadPdf(invoice.id!).subscribe({
      next: (blob) => {
        Swal.close();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `PurchaseInvoice_${invoice.invoiceNo}.pdf`;
        a.click();

        Swal.fire({
          icon: 'success',
          title: 'Download Started!',
          text: `PurchaseInvoice_${invoice.invoiceNo}.pdf is being downloaded.`,
          timer: 2500,
          showConfirmButton: false,
        });
      },
      error: (err) => {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Download Failed!',
          text: 'Unable to download the invoice PDF. Please try again later.',
          confirmButtonColor: '#d33',
        });
        console.error('PDF download error:', err);
      }
    });
  }

  /**
   * Send invoice via email
   */
  sendEmail(invoice: PurchaseInvoice) {
    this.service.sendEmail(invoice.id!).subscribe({
      next: (res) => {
        Swal.fire({
          icon: 'success',
          title: 'Email Sent',
          text: res,
          confirmButtonColor: '#3085d6',
        });
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          title: 'Failed!',
          text: 'Error while sending email.',
        });
        console.error(err);
      }
    });
  }
}
