import { Injectable } from '@angular/core';
import { Product } from './admin-product.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * ProductService
 * -------------------------------
 * This service handles all product-related data operations
 * such as fetching all products or retrieving a single product by ID.
 * It communicates with the backend API using Angular's HttpClient.
 */
@Injectable({
  providedIn: 'root' // Makes this service available throughout the entire app
})
export class ProductService {

  /** 
   * Base URL of the backend API endpoint for products.
   * Update this if the backend route changes.
   */
  private baseUrl = 'http://localhost:8080/api/products'; // Backend endpoint for product operations

  constructor(private http: HttpClient) { } // Inject HttpClient for making HTTP requests

  /**
   * Fetch all products from the backend
   * -----------------------------------
   * @returns Observable<Product[]> - A stream of product list data.
   * 
   * This method performs a GET request to retrieve all product records.
   * It’s typically used to display the full product catalog to users.
   */
  getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl);
  }

  /**
   * Fetch a single product by its ID
   * --------------------------------
   * @param id - The unique identifier of the product
   * @returns Observable<Product> - A stream containing one product object.
   * 
   * This method is useful for product detail pages or editing product info.
   */
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

}
