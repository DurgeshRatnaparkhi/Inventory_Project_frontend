import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PurchaseInvoice } from '../models/purchase-invoice/purchase-invoice.module';
import { Product } from './admin-product.service';

/**
 * Service to manage purchase invoices
 * Provides methods to create invoices, fetch invoices, download PDF, send emails,
 * and fetch products by supplier.
 */
@Injectable({
  providedIn: 'root' // Singleton service available throughout the app
})
export class PurchaseInvoiceService {

  /** Backend API base URL for purchase invoices */
  private baseUrl = 'http://localhost:8080/api/invoices/purchase';

  constructor(private http: HttpClient) { } // Inject HttpClient to make HTTP requests

  /**
   * Create a new purchase invoice
   * @param invoice - PurchaseInvoice object containing invoice data
   * @returns Observable<PurchaseInvoice> - The created invoice returned from the backend
   */
  createInvoice(invoice: PurchaseInvoice): Observable<PurchaseInvoice> {
    return this.http.post<PurchaseInvoice>(this.baseUrl, invoice);
  }

  /**
   * Fetch all purchase invoices
   * @returns Observable<PurchaseInvoice[]> - Array of all invoices
   */
  getAllInvoices(): Observable<PurchaseInvoice[]> {
    return this.http.get<PurchaseInvoice[]>(this.baseUrl);
  }

  /**
   * Fetch a single purchase invoice by ID
   * @param id - PurchaseInvoice ID
   * @returns Observable<PurchaseInvoice> - The requested invoice
   */
  getInvoiceById(id: number): Observable<PurchaseInvoice> {
    return this.http.get<PurchaseInvoice>(`${this.baseUrl}/${id}`);
  }

  /**
   * Download the PDF version of a purchase invoice
   * @param id - PurchaseInvoice ID
   * @returns Observable<Blob> - PDF file as a binary blob
   */
  downloadPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/pdf`, { responseType: 'blob' });
  }

  /**
   * Send the invoice via email
   * @param id - PurchaseInvoice ID
   * @returns Observable<string> - Backend response as text (e.g., "Email sent successfully")
   */
  sendEmail(id: number): Observable<string> {
    return this.http.post(`${this.baseUrl}/${id}/send-email`, {}, { responseType: 'text' });
  }

  /**
   * Fetch products supplied by a specific supplier
   * @param supplierId - Supplier ID
   * @returns Observable<Product[]> - Array of products provided by the supplier
   */
  getProductsBySupplier(supplierId: number): Observable<Product[]> {
    return this.http.get<Product[]>(`http://localhost:8080/api/products/supplier/${supplierId}`);
  }
  
  getInvoicesPaged(page: number, size: number, search: string = ''): Observable<any> {
  return this.http.get<any>(`${this.baseUrl}?page=${page}&size=${size}&search=${search}`);
}

}
