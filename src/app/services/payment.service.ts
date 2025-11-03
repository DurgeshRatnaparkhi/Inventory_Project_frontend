// payment.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private baseUrl = 'http://localhost:8080/api/payment';

  constructor(private http: HttpClient) {}

  // Create Razorpay order
  createOrder(amount: number, currency: string, receipt: string): Observable<any> {
    const body = { amount, currency, receipt };
    return this.http.post(`${this.baseUrl}/create-order`, body);
  }

  // Update invoice payment status for cash/online
  updatePaymentStatus(invoiceId: number, success: boolean): Observable<any> {
    return this.http.post(`${this.baseUrl}/update-status/${invoiceId}?success=${success}`, {});
  }

  // Pay via cash (simplified endpoint)
  payCash(invoiceId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/pay-cash/${invoiceId}`, {});
  }

  // Update Razorpay payment status
  updateRazorpayStatus(orderId: string, paymentId: string, invoiceId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/update-status?orderId=${orderId}&paymentId=${paymentId}&invoiceId=${invoiceId}`, {});
  }

  // Fetch all payment history
  getPaymentHistory(): Observable<any> {
    return this.http.get(`${this.baseUrl}/history`);
  }
}
