import { Component, Input, OnInit } from '@angular/core';
import { InvoiceService } from '../../../services/invoice.service';
import { Invoice } from '../../../models/invoice.model';
import jsPDF from 'jspdf';
import Swal from 'sweetalert2';
import { PaymentService } from '../../../services/payment.service';
declare var Razorpay: any;
 
@Component({
  selector: 'app-invoice-view',
  standalone: false,
  templateUrl: './invoice-view.component.html',
  styleUrls: ['./invoice-view.component.css']
})
export class InvoiceViewComponent implements OnInit {

  @Input() orderId!: number; // ✅ Input property for parent component to pass orderId
  invoice: Invoice | null = null; // ✅ Stores the loaded invoice
  loading = false; // ✅ Loader flag while fetching invoice
  paymentProcessing = false; // ✅ Flag to prevent multiple payment attempts
 
  constructor(private invoiceService: InvoiceService,private paymentService: PaymentService) { }
 
  ngOnInit(): void {
    // ✅ Load invoice if orderId is provided
    if (this.orderId) {
      this.loadInvoice();
    }
  }
 
  /**
   * Load invoice data from backend
   */
  loadInvoice(): void {
    this.loading = true;
    this.invoiceService.getInvoice(this.orderId).subscribe({
      next: res => {
        this.invoice = res;
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        console.error(err);
        Swal.fire('❌ Error', 'Failed to load invoice', 'error');
      }
    });
  }
 
  /**
   * Generate PDF of the invoice using jsPDF
   */
  generatePDF(): void {
    if (!this.invoice) return;
 
    const doc = new jsPDF();
    let y = 20;
    const leftX = 14;
    const lineSpacing = 7;
 
    // -------------------------------------------------------
    // Header section
    doc.setFontSize(12);
    doc.text('----------------------------------------------------------------------------------------------------------------------------------', leftX, y);
    y += lineSpacing;
    doc.setFontSize(16);
    doc.text('INVENTRY', 105, y, { align: 'center' });
    y += lineSpacing;
    doc.text(`SALES INVOICE (INVOICE NO: ${this.invoice.invoiceNo})`, 105, y, { align: 'center' });
    y += lineSpacing;
    doc.setFontSize(12);
    doc.text('----------------------------------------------------------------------------------------------------------------------------------', leftX, y);
 
    // Invoice details section
    y += 20;
    doc.text(`Invoice No: ${this.invoice.invoiceNo}`, 14, y);
    y += 7;
    doc.text(`Customer: ${this.invoice.customerName || this.invoice.supplierName}`, 14, y);
    y += 7;
    doc.text(`Customer Email: ${this.invoice.customerEmail}`, 14, y);
    y += 7;
    doc.text(`Date: ${new Date(this.invoice.createdAt).toLocaleDateString()}`, 14, y);
 
    // Products list section
    y += 15;
    doc.setFontSize(14);
    doc.text('Items:', 14, y);
    doc.setFontSize(12);
 
    y += 10;
 
    // Define column positions
    const colProduct = 14;
    const colQty = 100;
    const colPrice = 140;
    const colTotal = 180;
 
    // Table header
    doc.setFontSize(12);
    doc.text("Product", colProduct, y);
    doc.text("Qty", colQty, y);
    doc.text("Price", colPrice, y);
    doc.text("Total", colTotal, y);
 
    y += 7;
    doc.setLineWidth(0.5);
    doc.line(14, y, 200, y); // horizontal line under header
 
    // Table rows for products
    doc.setFontSize(11);
    this.invoice.products.forEach((p, index) => {
      y += 7;
      doc.text(`${p.productName}`, colProduct, y);
      doc.text(`${p.quantity}`, 105, y, { align: "right" });
      doc.text(`${p.unitPrice.toFixed(2)}`, 150, y, { align: "right" });
      doc.text(`${p.totalAmount.toFixed(2)}`, 190, y, { align: "right" });
    });
 
    // Totals section
    y += 10;
    doc.setFontSize(12);
    doc.text('----------------------------------------------------------------------------------------------------------------------------------', leftX, y);
 
    const pageWidth = doc.internal.pageSize.getWidth();
    const marginRight = 19;
    const rightX = pageWidth - marginRight;
 
    // Subtotal
    y += 7;
    doc.text(`Subtotal: ${this.invoice.subtotal?.toFixed(2) ?? '0.00'}`, rightX, y, { align: 'right' });
    y += 4;
 
    // Tax
    y += 7;
    doc.text(`Tax(18%): ${this.invoice.tax?.toFixed(2) ?? '0.00'}`, rightX, y, { align: 'right' });
    y += 4;
    doc.text('----------------------------------------------------------------------------------------------------------------------------------', leftX, y);
 
    // Grand Total
    y += 7;
    doc.text(`Grand Total: ${this.invoice.grandTotal.toFixed(2)}`, rightX, y, { align: 'right' });
    y += 4;
    doc.text('----------------------------------------------------------------------------------------------------------------------------------', leftX, y);
    y += 4;
 
    // Payment Status
    doc.text(`Payment Status:${this.invoice.paymentStatus}`, 80, y);
    y += 4;
    doc.text('----------------------------------------------------------------------------------------------------------------------------------', leftX, y);
 
    // Save PDF file
    doc.save(`${this.invoice.invoiceNo}.pdf`);
  }
 
  /**
   * Send invoice PDF to customer email
   */
  sendEmail(): void {
    if (!this.invoice) return;
 
    // ✅ Determine email from invoice object
    const clientEmail =
      (this.invoice as any).customerEmail ||
      (this.invoice as any).email ||
      (this.invoice as any).customer?.email ||
      '';
 
    if (!clientEmail) {
      Swal.fire('⚠️ Missing Email', 'No email found for this invoice.', 'warning');
      return;
    }
 
    // Call backend to send invoice
    this.invoiceService.sendInvoiceEmail(this.invoice.orderId, clientEmail).subscribe({
      next: () =>
        Swal.fire('✅ Success', `Invoice sent successfully to ${clientEmail}!`, 'success'),
      error: (err) => {
        console.error(err);
        Swal.fire('❌ Error', 'Failed to send invoice.', 'error');
      },
    });
  }
 
getOrderTotal(): number {
  if (!this.invoice) return 0;
 
  // If backend already provides grandTotal (tax included), use that
  if (this.invoice.grandTotal) return this.invoice.grandTotal;
 
  // Otherwise calculate manually: subtotal + 18% GST
  const subtotal = this.invoice.subtotal ?? 0;
  const tax = subtotal * 0.18;
  return subtotal + tax;
}
 
 
 
  payWithRazorpay() {
  if (!this.invoice) {
    Swal.fire('⚠️ Error', 'Invoice not loaded yet.', 'warning');
    return;
  }

  // Check if payment is already processed
  if (this.invoice.paymentStatus === 'PAID' || this.invoice.paymentStatus === 'SUCCESS') {
    Swal.fire('⚠️ Already Paid', 'This invoice has already been paid.', 'warning');
    return;
  }

  if (this.paymentProcessing) {
    Swal.fire('⚠️ Processing', 'Payment is already being processed.', 'warning');
    return;
  }

  const totalAmount = this.invoice.grandTotal || 0;
  console.log('Total Amount (INR):', totalAmount);

  if (totalAmount < 1) {
    Swal.fire('⚠️ Warning', 'Minimum payment amount is ₹1', 'warning');
    return;
  }

  this.paymentProcessing = true;

  const amountInPaise = Math.round(totalAmount * 100);
  const receiptId = `order_rcptid_${Date.now()}`;

  this.paymentService.createOrder(amountInPaise, 'INR', receiptId).subscribe({
    next: (orderResponse: any) => {
      console.log('Razorpay Order Response:', orderResponse);

      const options = {
        key: 'rzp_test_RSqbWHpGcC982W',
        amount: orderResponse.amount,
        currency: 'INR',
        name: 'Inventry System',
        description: 'Invoice Payment',
        order_id: orderResponse.id,
       handler: (response: any) => {
  this.paymentProcessing = false;
  Swal.fire('✅ Payment Successful', `Payment ID: ${response.razorpay_payment_id}`, 'success');

  // Update backend with orderId and paymentId
  if (this.invoice?.id && response.razorpay_order_id) {
    this.paymentService.updateRazorpayStatus(
      response.razorpay_order_id,
      response.razorpay_payment_id,
      this.invoice.id
    ).subscribe({
      next: () => {
        Swal.fire('🎉 Success', 'Invoice marked as PAID!', 'success');
        this.loadInvoice();
      },
      error: (err) => {
        console.error('Error updating payment status:', err);
        Swal.fire('⚠️ Warning', 'Payment done but invoice not updated.', 'warning');
      }
    });
  }
},

        prefill: {
          name: this.invoice?.customerName || 'Customer',
          email: this.invoice?.customerEmail || 'test@example.com',
          contact: '9999999999'
        },
        theme: { color: '#3399cc' }
      };

      const rzp = new Razorpay(options);
      rzp.open();

      rzp.on('payment.failed', (response: any) => {
        this.paymentProcessing = false;
        Swal.fire('❌ Payment Failed', response.error?.description || 'Unknown error', 'error');

        // Record failed payment in history
        this.paymentService.updatePaymentStatus(this.invoice!.id, false).subscribe({
          next: () => {
            console.log('Failed payment recorded');
          },
          error: (err) => {
            console.error('Error recording failed payment:', err);
          }
        });
      });
    },
    error: (err) => {
      this.paymentProcessing = false;
      console.error('Error creating Razorpay order:', err);
      Swal.fire('❌ Error', err.error?.error || 'Failed to initiate payment.', 'error');
    }
  });
}
 
payCash() {
  if (!this.invoice) {
    Swal.fire('⚠️ Error', 'Invoice not loaded yet.', 'warning');
    return;
  }

  // Check if payment is already processed
  if (this.invoice.paymentStatus === 'PAID' || this.invoice.paymentStatus === 'SUCCESS') {
    Swal.fire('⚠️ Already Paid', 'This invoice has already been paid.', 'warning');
    return;
  }

  if (this.paymentProcessing) {
    Swal.fire('⚠️ Processing', 'Payment is already being processed.', 'warning');
    return;
  }

  this.paymentProcessing = true;

  this.paymentService.payCash(this.invoice.id).subscribe({
    next: () => {
      this.paymentProcessing = false;
      Swal.fire('✅ Success', 'Invoice marked as PAID (Cash Payment)', 'success');
      this.loadInvoice(); // Refresh invoice to show updated payment status
    },
    error: (err) => {
      this.paymentProcessing = false;
      console.error('Error updating cash payment:', err);
      Swal.fire('❌ Error', 'Failed to mark invoice as PAID', 'error');
    }
  });
}
 
 
 
 
}
 