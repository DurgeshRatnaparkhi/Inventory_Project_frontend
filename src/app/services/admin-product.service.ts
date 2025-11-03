import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Supplier } from '../models/Supplier.Model';

/**
 * Product model used for add/update/view in frontend
 */
export interface Product {
  id?: number;                 // Optional: Product ID (assigned by backend)
  name: string;                // Product name (required)
  description?: string;        // Optional: Product description
  sku?: string;                // Optional: Stock Keeping Unit
  price?: number | null;       // Optional: Price of product
  stock?: number | null;       // Optional: Stock quantity
  unit?: string;               // Optional: Unit of measurement
  categoryId?: number;         // Optional: Category ID reference
  warehouseId: number;         // Required: Warehouse ID reference
  supplierId: number;          // Required: Supplier ID reference

  // Optional for frontend forms or selection
  supplierIds?: number[];      // Multi-supplier selection IDs
  suppliers?: Supplier[];      // List of Supplier objects
  supplierNames?: string[];    // Names of suppliers
  selected?: boolean;          // Used for checkbox selection in UI
  selectedQty?: number;        // Selected quantity in UI
}

/**
 * ProductHistory interface for tracking changes to a product
 */
export interface ProductHistory {
  productId: number;           // Product ID
  name: string;                // Product name
  sku?: string;                // Optional SKU
  description?: string;        // Optional description
  price?: number | null;       // Optional price
  stock?: number | null;       // Optional stock
  categoryName: string;        // Category name (from backend)
  warehouseName: string;       // Warehouse name (from backend)
  action: string;              // Action performed (add/update/delete)
  modifiedBy: string;          // User who modified
  modifiedDate: string;        // ISO date string from backend
}

/**
 * Service to handle all admin product operations
 */
@Injectable({
  providedIn: 'root' // Singleton service available app-wide
})
export class AdminProductService {

  /** Backend API base URL for products */
  private baseUrl = 'http://localhost:8080/api/products';

  constructor(private http: HttpClient) {} // Inject HttpClient for HTTP requests

  /**
   * Helper method to get HTTP headers with JWT token
   */
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken'); // Get token from localStorage
    return new HttpHeaders({
      'Content-Type': 'application/json',         // Content type JSON
      Authorization: `Bearer ${token}`            // Add Bearer token
    });
  }

  /**
   * Get all products (list)
   * Handles both paginated and non-paginated responses
   */
  getAll(): Observable<Product[]> {
    return this.http.get<any>(this.baseUrl, {
      headers: this.getAuthHeaders()
    }).pipe(
      map(data => {
        if (Array.isArray(data)) {                  // If direct array returned
          return data;
        } else if (data && Array.isArray(data.content)) { // If paginated response
          return data.content;
        }
        return [];                                  // Return empty array if no data
      })
    );
  }

  /**
   * Get product by ID
   * @param id - Product ID
   */
  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Add new product
   * @param product - Product object to add
   */
  add(product: Product): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, product, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Update existing product by ID
   * @param id - Product ID
   * @param product - Updated product object
   */
  update(id: number, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, product, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Delete product by ID
   * @param id - Product ID
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Fetch product history for a single product
   * @param productId - Product ID
   */
  getProductHistory(productId: number): Observable<ProductHistory[]> {
    return this.http.get<ProductHistory[]>(
      `${this.baseUrl}/history?productId=${productId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Fetch all product history
   * Uses paged API with large size to get all records
   */
  getAllProductHistory(): Observable<ProductHistory[]> {
    return this.getProductHistoryPaged(0, 1000).pipe(
      map(data => data.content || []) // Extract content array or empty
    );
  }

  /**
   * Fetch product history with pagination
   * @param page - Page number
   * @param size - Number of records per page
   */
  getProductHistoryPaged(page: number, size: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/history?page=${page}&size=${size}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Search products with optional date range
   * @param query - Search query string
   * @param page - Page number (default 0)
   * @param size - Page size (default 10)
   * @param fromDate - Optional from date filter
   * @param toDate - Optional to date filter
   */
  searchProducts(
    query: string,
    page: number = 0,
    size: number = 10,
    fromDate?: string,
    toDate?: string
  ): Observable<Product[]> {
    let params: any = {
      query: query || '',
      page: page.toString(),
      size: size.toString()
    };

    if (fromDate) {
      params.fromDate = fromDate;
    }
    if (toDate) {
      params.toDate = toDate;
    }

    return this.http.get<Product[]>(`${this.baseUrl}/search`, {
      headers: this.getAuthHeaders(),
      params
    });
  }

  /**
   * Get products with pagination
   * @param page - Page number
   * @param size - Page size
   */
  getProductsPaged(page: number, size: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}?page=${page}&size=${size}`, {
      headers: this.getAuthHeaders()
    });
  }


  /**
 * Get ALL products by fetching all paginated pages
 * Used for order form where full product list is needed
 */
getAllProductsNoPagination(): Observable<Product[]> {
  const allProducts: Product[] = [];
  const pageSize = 50; // adjust according to backend

  const fetchPage = (page: number): Observable<Product[]> => {
    return this.http.get<any>(
      `${this.baseUrl}?page=${page}&size=${pageSize}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      map(res => {
        const content = Array.isArray(res.content) ? res.content : [];
        allProducts.push(...content);
        return content;
      })
    );
  };

  return new Observable<Product[]>(observer => {
    let currentPage = 0;

    const loadNextPage = () => {
      fetchPage(currentPage).subscribe({
        next: (products) => {
          if (products.length < pageSize) {
            observer.next(allProducts);
            observer.complete();
          } else {
            currentPage++;
            loadNextPage();
          }
        },
        error: (err) => observer.error(err)
      });
    };

    loadNextPage();
  });
}

}
