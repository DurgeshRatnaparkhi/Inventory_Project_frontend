import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';
import { Order, SalesOrdersService } from '../../../services/sales-orders.service';
import { InvoiceService } from '../../../services/invoice.service';

@Component({
  selector: 'app-order-details',
  standalone: false, // part of module
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.css']
})
export class OrderDetailsComponent {
  /** Current order ID from query params */
  orderId: number = 1;

  /** Full order object */
  order: any;

  /** Store the latest order ID (used for invoice generation) */
  latestOrderId: number | null = null;

  /** Generated invoice object */
  generatedInvoice: any | null = null;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private salesOrdersService: SalesOrdersService,
    private invoiceService: InvoiceService
  ) {}

  /** Angular init hook */
  ngOnInit(): void {
    // Get orderId from query params if available
    const paramId = this.route.snapshot.queryParamMap.get('orderId');
    if (paramId) {
      this.orderId = Number(paramId);
      this.latestOrderId = this.orderId; // assign for invoice generation
    }

    this.getOrder(); // Fetch order details from backend
  }

  /** ✅ Fetch order from backend */
  getOrder() {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });

    this.http.get<any>(`http://localhost:8080/api/sales-orders/${this.orderId}`, { headers })
      .subscribe({
        next: (res) => {
          this.order = res;
          this.latestOrderId = res.id; // update latest order ID
        },
        error: () => alert('Order not found!')
      });
  }

  /** Navigate back to order form list */
  close() {
    this.router.navigate(['/order-form']);
  }

  /** ✅ Cancel the current order */
  cancelOrder() {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to cancel this order?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, cancel it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        const headers = new HttpHeaders({
          'Authorization': `Bearer ${this.authService.getToken()}`
        });

        this.http.put<any>(`http://localhost:8080/api/sales-orders/${this.orderId}/cancel`, {}, { headers })
          .subscribe({
            next: (res) => {
              this.order = res; // update local order object
              Swal.fire('✅ Cancelled!', 'Order has been cancelled.', 'success');
            },
            error: (err) => {
              console.error(err);
              Swal.fire('❌ Error', err.error?.message || 'Failed to cancel order', 'error');
            }
          });
      }
    });
  }

  /** Navigate to update order form with query param */
  goToUpdateOrder() {
    if (!this.order?.id) return;
    this.router.navigate(['/update-order-form'], { queryParams: { orderId: this.order.id } });
  }

  /** ✅ Generate invoice for the current order */
  generateInvoice() {
    if (!this.order || !this.order.id) {
      Swal.fire('⚠️ Warning', 'No order to generate invoice for.', 'warning');
      return;
    }

    const orderId = this.order.id;

    this.invoiceService.generateInvoice(orderId).subscribe({
      next: (invoice) => {
        Swal.fire('🧾 Success', `Invoice Generated: ${invoice.invoiceNo}`, 'success').then(() => {
          // Redirect to Invoice List and pass orderId to highlight/show it
          this.router.navigate(['/invoices'], { queryParams: { orderId: invoice.orderId } });
        });
      },
      error: (err) => {
        console.error(err);
        if (err.status === 400) {
          // Invoice already exists
          Swal.fire('ℹ️ Info', 'Invoice already exists for this order.', 'info').then(() => {
            this.router.navigate(['/invoices'], { queryParams: { orderId } });
          });
        } else {
          Swal.fire('❌ Error', 'Failed to generate invoice. Check backend logs.', 'error');
        }
      }
    });
  }

}
