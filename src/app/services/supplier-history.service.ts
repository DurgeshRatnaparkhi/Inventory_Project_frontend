import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SupplierHistory } from '../models/supplier-history.model';

/**
 * Service to manage supplier history data
 * Provides methods to fetch all supplier history records or paginated results
 */
@Injectable({
  providedIn: 'root' // Makes this service a singleton available app-wide
})
export class SupplierHistoryService {

  /** Base URL for supplier history API */
  private apiUrl = 'http://localhost:8080/api/suppliers/history';

  constructor(private http: HttpClient) {} // Inject HttpClient to perform HTTP requests

  /**
   * Helper method to get HTTP headers with JWT token for authorization
   * @returns HttpHeaders - Headers with Content-Type and Authorization
   */
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken'); // Retrieve JWT token from local storage
    return new HttpHeaders({
      'Content-Type': 'application/json',      // JSON content type
      Authorization: `Bearer ${token}`         // Include JWT token in Authorization header
    });
  }

  /**
   * Fetch all supplier history records
   * @returns Observable<SupplierHistory[]> - Array of SupplierHistory objects
   * 
   * This method performs a GET request to the backend API.
   * It is useful to display complete supplier history for admin or auditing purposes.
   */
  getAllHistory(): Observable<SupplierHistory[]> {
    return this.http.get<SupplierHistory[]>(this.apiUrl, { headers: this.getAuthHeaders() });
  }

  /**
   * Fetch paginated supplier history records
   * @param page - Page number (0-based)
   * @param size - Number of records per page
   * @returns Observable<any> - Paginated response containing supplier history data
   * 
   * This method is useful when supplier history data is large and needs pagination.
   */
  getAllHistoryPaged(page: number, size: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}?page=${page}&size=${size}`, { headers: this.getAuthHeaders() });
  }

}
