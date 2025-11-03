import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/** 
 * DTO (Data Transfer Object) for Category.
 * This defines the structure of category data exchanged with the backend.
 */
export interface CategoryDto {
  id?: number;          // Optional: Category ID (assigned by backend)
  name: string;         // Category name (required)
  description?: string; // Optional: Category description
}

/**
 * Service for Admin category operations.
 * Provides CRUD methods for categories.
 */
@Injectable({
  providedIn: 'root' // Service is singleton and available throughout the app
})
export class AdminCategoryService {

  /** Backend API base URL for category endpoints */
  private baseUrl = 'http://localhost:8080/api/categories';  

  constructor(private http: HttpClient) {} // Inject HttpClient for making HTTP requests

  /**
   * Placeholder method (currently not implemented)
   * Typically used to get all categories (legacy or unused)
   */
  getAll() {
    throw new Error('Method not implemented.');
  }

  /** 
   * Add a new category (Admin only)
   * @param category - Category data to add
   * @returns Observable<CategoryDto> - Newly created category
   */
  addCategory(category: CategoryDto): Observable<CategoryDto> {
    return this.http.post<CategoryDto>(this.baseUrl, category);
  }

  /**
   * Update an existing category by ID (Admin only)
   * @param id - ID of the category to update
   * @param category - Updated category data
   * @returns Observable<CategoryDto> - Updated category
   */
  updateCategory(id: number, category: CategoryDto): Observable<CategoryDto> {
    return this.http.put<CategoryDto>(`${this.baseUrl}/${id}`, category);
  }

  /**
   * Delete a category by ID (Admin only)
   * @param id - ID of the category to delete
   * @returns Observable<void> - No content returned
   */
  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /**
   * Get all categories (accessible by any role with permission)
   * @returns Observable<CategoryDto[]> - Array of categories
   */
  getAllCategories(): Observable<CategoryDto[]> {
    return this.http.get<CategoryDto[]>(this.baseUrl);
  }

}
