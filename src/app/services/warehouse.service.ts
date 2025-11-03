import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Warehouse } from '../models/warehouse';

/**
 * Service to manage warehouses
 * Provides CRUD operations, warehouse history, and user-specific warehouse access
 */
@Injectable({
  providedIn: 'root' // Singleton service available across the app
})
export class WarehouseService {

  constructor(private http: HttpClient) { }

  /** Base URLs for warehouse APIs */
  private url = 'http://localhost:8080/api/warehouses';
  private baseurl = 'http://localhost:8080/api/audit-logs'; // Not used in current methods

  /**
   * Fetch all warehouses
   * @returns Observable<Warehouse[]> - Array of Warehouse objects
   */
  getWarehouse(): Observable<Warehouse[]> {
    return this.http.get<Warehouse[]>(`${this.url}`);
  }

  /**
   * Create a new warehouse
   * @param warehouse - Warehouse object to create
   * @returns Observable<Warehouse> - Created warehouse returned from backend
   */
  createWarehouse(warehouse: Warehouse): Observable<Warehouse> {
    return this.http.post<Warehouse>(`${this.url}`, warehouse);
  }

  /**
   * Fetch a single warehouse by ID
   * @param id - Warehouse ID
   * @returns Observable<Warehouse> - Warehouse object
   */
  getWarehouseById(id: number): Observable<Warehouse> {
    return this.http.get<Warehouse>(`${this.url}/${id}`);
  }

  /**
   * Update an existing warehouse
   * @param id - Warehouse ID
   * @param warehouse - Updated warehouse object
   * @returns Observable<Warehouse> - Updated warehouse returned from backend
   */
  updateWarehouse(id: number, warehouse: Warehouse): Observable<Warehouse> {
    return this.http.put<Warehouse>(`${this.url}/${id}`, warehouse);
  }

  /**
   * Delete a warehouse by ID
   * @param id - Warehouse ID
   * @returns Observable<object> - Response from backend
   */
  deleteWarehouse(id: number): Observable<object> {
    return this.http.delete(`${this.url}/${id}`);
  }

  /**
   * Fetch all warehouse history (formatted)
   * @returns Observable<any[]> - Array of history records
   */
  getAllWarehouseHistory(): Observable<any[]> {
    return this.http.get<any[]>(`${this.url}/formatted-history`);
  }

  /**
   * Fetch paginated warehouse history
   * @param page - Page number (0-based)
   * @param size - Number of records per page
   * @returns Observable<any> - Paginated history data
   */
  getWarehouseHistoryPaged(page: number, size: number): Observable<any> {
    return this.http.get<any>(`${this.url}/formatted-history?page=${page}&size=${size}`);
  }

  /**
   * Fetch warehouses assigned to the currently logged-in user
   * @returns Observable<any> - Array of warehouses accessible by the user
   */
  getMyWarehouses(): Observable<any> {
    return this.http.get<any>(`${this.url}/my-warehouses`);
  }

}
