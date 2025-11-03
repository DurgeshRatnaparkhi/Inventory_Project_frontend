import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuditLog } from '../models/audit-log.model';

/**
 * Service to handle Audit Log operations
 * Fetches logs from backend for admin or warehouse-specific views
 */
@Injectable({
  providedIn: 'root' // Singleton service available throughout the app
})
export class AuditLogService {

  /** Backend API base URL for audit logs */
  private baseUrl = 'http://localhost:8080/audit-logs';

  constructor(private http: HttpClient) { } // Inject HttpClient to make HTTP requests

  /**
   * Helper method to get HTTP headers with JWT token
   * Adds 'Content-Type' and 'Authorization' headers for secured endpoints
   */
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken'); // Fetch token from local storage
    return new HttpHeaders({
      'Content-Type': 'application/json',           // Set content type to JSON
      Authorization: `Bearer ${token}`              // Add Bearer token for authentication
    });
  }

  /**
   * Fetch all audit logs
   * Returns the complete list of logs (may be large for many records)
   * @returns Observable<AuditLog[]> - Array of audit logs
   */
  getAllAuditLogs(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.baseUrl, { headers: this.getAuthHeaders() });
  }

  /**
   * Fetch paged audit logs (all logs)
   * @param page - Page number (0-based)
   * @param size - Number of records per page
   * @returns Observable<any> - Paginated response containing logs and metadata
   */
  getAllAuditLogsPaged(page: number, size: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}?page=${page}&size=${size}&sort=timestamp,desc`, { headers: this.getAuthHeaders() });
  }

  /**
   * Fetch audit logs related to the current user's warehouse(s)
   * Useful for warehouse managers to see only relevant logs
   * @returns Observable<any> - Logs for the user's warehouse(s)
   */
  getMyWarehouseLogs(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/my-warehouses?sort=timestamp,desc`, { headers: this.getAuthHeaders() });
  }

  /**
   * Fetch paged audit logs for current user's warehouse(s)
   * @param page - Page number (0-based)
   * @param size - Number of records per page
   * @returns Observable<any> - Paginated logs for the user's warehouse(s)
   */
  getMyWarehouseLogsPaged(page: number, size: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/my-warehouses?page=${page}&size=${size}&sort=timestamp,desc`, { headers: this.getAuthHeaders() });
  }

}
