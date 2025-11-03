import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Invoice } from '../models/invoice.model';
import { AuthService } from './auth.service';

/**
 * Service to manage invoice-related operations
 * Handles generating invoices, fetching invoices, and sending invoice emails
 */
@Injectable({
  providedIn: 'root' // Singleton service available app-wide
})
export class InvoiceService {

  /** Backend API base URL */
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient, private authService: AuthService) { }

  /**
   * Helper method to get HTTP headers with Authorization token
   * Ensures secure endpoints receive JWT token
   */
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
  }

  /**
   * Generate an invoice for a specific order
   * @param orderId - ID of the order
   * @returns Observable<Invoice> - Newly generated invoice
   */
  generateInvoice(orderId: number): Observable<Invoice> {
    return this.http.post<Invoice>(
      `${this.baseUrl}/orders/${orderId}/invoice/create`,
      {}, // Empty body for POST request
      { headers: this.getHeaders() } // Add JWT token in headers
    );
  }

  /**
   * Fetch the invoice for a specific order
   * @param orderId - ID of the order
   * @returns Observable<Invoice> - Invoice object
   */
  getInvoice(orderId: number): Observable<Invoice> {
    return this.http.get<Invoice>(
      `${this.baseUrl}/orders/${orderId}/invoice`,
      { headers: this.getHeaders() } // Add JWT token in headers
    );
  }

  /**
   * Get all invoices
   * @returns Observable<Invoice[]> - Array of invoices
   */
  getAllInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.baseUrl}/invoices`, { headers: this.getHeaders() });
  }

  /**
   * Send invoice email without attachment
   * @param orderId - ID of the order
   * @param email - Recipient email address
   * @returns Observable<any> - Backend response (text)
   */
  sendInvoiceEmail(orderId: number, email: string) {
    return this.http.post(
      `${this.baseUrl}/orders/${orderId}/invoice/send?email=${email}`,
      {}, // Empty body
      { headers: this.getHeaders(), responseType: 'text' } // JWT + expect text response
    );
  }

  /**
   * (Commented out) Send invoice email with PDF attachment
   * Uses FormData to send PDF file along with email
   * Uncomment if backend supports sending PDFs
   */
  // sendInvoiceEmailWithPdf(orderId: number, email: string, pdfBlob: Blob) {
  //   const formData = new FormData();
  //   formData.append('file', pdfBlob, `invoice-${orderId}.pdf`);
  //   formData.append('email', email);
  //
  //   return this.http.post(
  //     `${this.baseUrl}/orders/${orderId}/invoice/send-with-pdf`,
  //     formData,
  //     { headers: this.getHeaders(), responseType: 'text' }
  //   );
  // }

}
