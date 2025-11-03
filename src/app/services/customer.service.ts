import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service to manage Customer operations
 * Provides CRUD methods and registration for customers
 */
@Injectable({
  providedIn: 'root' // Singleton service available throughout the app
})
export class CustomerService {

  /** Backend API base URL for customer CRUD operations */
  private baseUrl = 'http://localhost:8080/api/customers';

  /** Backend API URL for customer registration via AuthService */
  private registerUrl = 'http://localhost:8080/api/auth/register-customer';

  constructor(private http: HttpClient) {} // Inject HttpClient for HTTP requests

  /** 
   * Get all customers
   * @returns Observable<any[]> - Array of customers
   */
  getCustomers(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  /**
   * Get a single customer by ID
   * @param id - Customer ID
   * @returns Observable<any> - Customer object
   */
  getCustomerById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  /**
   * Add a new customer directly
   * @param customer - Customer object
   * @returns Observable<any> - Created customer
   */
  addCustomer(customer: any): Observable<any> {
    return this.http.post<any>(this.baseUrl, customer);
  }

  /**
   * Update an existing customer by ID
   * @param id - Customer ID
   * @param customer - Updated customer data
   * @returns Observable<any> - Updated customer
   */
  updateCustomer(id: number, customer: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, customer);
  }

  /**
   * Delete a customer by ID
   * @param id - Customer ID
   * @returns Observable<void> - No content returned
   */
  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
  
  /**
   * Register a new customer via Auth API
   * @param customer - Customer object for registration
   * @returns Observable<any> - Response from Auth endpoint
   */
  registerCustomer(customer: any): Observable<any> {
    return this.http.post<any>(this.registerUrl, customer);
  }
}
