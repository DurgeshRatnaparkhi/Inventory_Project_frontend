// src/app/services/sales-orders.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Interface representing a product in an order request
 * Supports multi-product orders
 */
export interface ProductOrder {
  productId: number;        // ID of the product being ordered
  warehouseId: number;      // Warehouse from which product will be shipped
  quantity: number;         // Quantity ordered
  customerId?: number;      // Optional customer ID (if needed)
  
  status?: string;          // Optional order status
  selectedQty?: number;     // Optional UI-only field for selection in frontend
  warehouseQuantity?: number; // Optional field for warehouse stock info
  availableStock?: number;  // Optional field for available stock
  price?: number;           // Optional product price
}

/**
 * Interface representing product data returned from backend in an order
 */
export interface OrderItem {
  productId: number;        // Product ID
  warehouseId: number;      // Warehouse ID
  productName: string;      // Product name
  warehouseName: string;    // Warehouse name
  quantity: number;         // Quantity ordered
  warehouseQuantity?: number; // Optional warehouse stock info
  availableStock?: number;    // Optional available stock
  price?: number;             // Product price
}

/**
 * Interface representing an order
 */
export interface Order {
  id?: number;              // Order ID
  customerId?: number;      // Customer ID
  products: ProductOrder[]; // List of products in the order
  status?: string;          // Current status of the order
  createdAt?: string;       // Order creation timestamp
  orderNo?: string;         // Order number (optional)
  customerName?: string;    // Customer name (optional)
  items?: OrderItem[];      // Detailed list of order items returned from backend
}

/**
 * Service to manage sales orders
 * Provides CRUD operations for sales orders
 */
@Injectable({
  providedIn: 'root' // Makes this service available app-wide
})
export class SalesOrdersService {
  /** Base URL for sales orders API */
  private baseUrl = 'http://localhost:8080/api/sales-orders';

  constructor(private http: HttpClient) {} // Inject HttpClient for API requests

  /**
   * Place a new order
   * @param order - Order object containing customer and products info
   * @returns Observable<Order> - Created order returned from backend
   */
  placeOrder(order: Order): Observable<Order> {
    return this.http.post<Order>(this.baseUrl, order);
  }

  /**
   * Fetch all sales orders
   * @returns Observable<Order[]> - List of all orders
   */
  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.baseUrl);
  }

  /**
   * Fetch a single order by ID
   * @param id - Order ID
   * @returns Observable<Order> - The requested order
   */
  getOrderById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/${id}`);
  }

  /**
   * Delete an order by ID
   * @param id - Order ID
   * @returns Observable<void> - No content returned
   */
  deleteOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /**
   * Update an existing order
   * @param id - Order ID
   * @param order - Updated order data
   * @returns Observable<Order> - Updated order returned from backend
   */
  updateOrder(id: number, order: Order): Observable<Order> {
    return this.http.put<Order>(`${this.baseUrl}/${id}`, order);
  }

}
