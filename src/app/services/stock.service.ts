import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Stock } from '../models/stock.model';

/**
 * Service to manage stock-related operations
 * Provides methods to fetch stock/products information for warehouses
 */
@Injectable({
  providedIn: 'root' // Makes this service a singleton, available app-wide
})
export class StockService {

  /** Base URL of the backend API for stock operations */
  private apiUrl = 'http://localhost:8080/api/stocks';
  private baseUrl = 'http://localhost:8080/api/stocks';

  constructor(private http: HttpClient) {} // Inject HttpClient to make API requests

  /**
   * Fetch all products available in a specific warehouse
   * @param warehouseId - ID of the warehouse
   * @returns Observable<Stock[]> - Array of Stock objects representing products in the warehouse
   * 
   * This method performs a GET request to the backend endpoint:
   * /api/stocks/warehouse/{warehouseId}/products
   * It is typically used to display warehouse stock in inventory or stock management pages.
   */

  /** Get all stock items for a warehouse */
  getProductsByWarehouse(warehouseId: number): Observable<Stock[]> {
    return this.http.get<Stock[]>(`${this.baseUrl}/warehouse/${warehouseId}/products`);
  }
  
  /** Update stock quantity */
  updateStock(stockId: number, request: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/update/${stockId}`, request);
  }

  /** Delete stock */
  deleteStock(stockId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${stockId}`);
  }
}
