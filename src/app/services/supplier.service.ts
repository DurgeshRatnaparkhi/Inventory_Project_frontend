import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Supplier } from '../models/Supplier.Model';

/**
 * Service to manage supplier-related operations
 * Provides CRUD, search, pagination, and supplier history functionalities
 */
@Injectable({
  providedIn: 'root' // Makes this service a singleton available throughout the app
})
export class SupplierService {

  /** Base URL for supplier API endpoints */
  private apiUrl = 'http://localhost:8080/api/suppliers';

  constructor(private http: HttpClient) {} // Inject HttpClient for HTTP requests

  /**
   * Helper method to generate HTTP headers with JWT token
   * Ensures secure endpoints are accessed with proper authorization
   * @returns HttpHeaders - Headers containing Content-Type and Authorization
   */
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken'); // Get JWT from localStorage
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}` // Include token in Authorization header
    });
  }

  /**
   * Fetch all suppliers
   * Handles both paginated and non-paginated responses from backend
   * @returns Observable<Supplier[]> - Array of suppliers
   */
  getAllSuppliers(): Observable<Supplier[]> {
    return this.http.get<any>(this.apiUrl, { headers: this.getAuthHeaders() }).pipe(
      map(data => {
        if (Array.isArray(data)) {
          return data; // Direct array returned
        } else if (data && Array.isArray(data.content)) {
          return data.content; // Paginated response
        }
        return [];
      })
    );
  }

  /**
   * Fetch suppliers with pagination and optional search term
   * @param page - Page number (0-based)
   * @param size - Number of records per page
   * @param searchTerm - Optional search keyword
   * @returns Observable<any> - Paginated supplier data
   */
  getSuppliersPaged(page: number, size: number, searchTerm: string = ''): Observable<any> {
    let url = `${this.apiUrl}?page=${page}&size=${size}`;
    if (searchTerm.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`; // Add search query if provided
    }
    return this.http.get<any>(url, { headers: this.getAuthHeaders() });
  }

  /**
   * Fetch a single supplier by ID
   * @param id - Supplier ID
   * @returns Observable<Supplier> - Supplier object
   */
  getSupplierById(id: number): Observable<Supplier> {
    return this.http.get<Supplier>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }

  /**
   * Create a new supplier
   * @param supplier - Supplier object to create
   * @returns Observable<Supplier> - Created supplier returned from backend
   */
  createSupplier(supplier: Supplier): Observable<Supplier> {
    return this.http.post<Supplier>(this.apiUrl, supplier, { headers: this.getAuthHeaders() });
  }

  /**
   * Fetch paginated supplier history
   * @param page - Page number
   * @param size - Number of records per page
   * @returns Observable<any> - Paginated supplier history data
   */
  getSupplierHistoryPaged(page: number, size: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/history?page=${page}&size=${size}`, { headers: this.getAuthHeaders() });
  }

  /**
   * Update an existing supplier
   * @param id - Supplier ID
   * @param supplier - Updated supplier object
   * @returns Observable<Supplier> - Updated supplier returned from backend
   */
  updateSupplier(id: number, supplier: Supplier): Observable<Supplier> {
    return this.http.put<Supplier>(`${this.apiUrl}/${id}`, supplier, { headers: this.getAuthHeaders() });
  }

  /**
   * Delete a supplier
   * @param id - Supplier ID
   * @returns Observable<any> - Response from backend (as text)
   */
  deleteSupplier(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text', headers: this.getAuthHeaders() });
  }

}
