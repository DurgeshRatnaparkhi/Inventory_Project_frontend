import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { UserData } from '../models/userdata';

/**
 * AuthService handles authentication, user management, and role-based access
 * Provides login, registration, token management, and current user state
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  /** Backend API base URL */
  private baseUrl = 'http://localhost:8080/api/auth';

  /** BehaviorSubject to store the current logged-in user */
  private currentUserSubject = new BehaviorSubject<UserData | null>(null);

  /** Observable of the current user for components to subscribe to */
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    this.loadCurrentUser(); // Load user from localStorage on service init
  }

  /**
   * Helper to get HTTP headers with JWT token for secured endpoints
   */
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    };
  }

  /**
   * Register a new user depending on the role
   * Maps roles to specific backend endpoints
   */
  registerUser(userData: UserData): Observable<string> {
    let endpoint = `${this.baseUrl}/register-user`; // default endpoint
    let payload: any = userData;

    const roleWithPrefix = 'ROLE_' + userData.role.toUpperCase();

    if (userData.role === 'CUSTOMER') {
      endpoint = `${this.baseUrl}/register-customer`;
      payload = {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: roleWithPrefix
      };
    } else if (userData.role === 'MANAGER') {
      endpoint = `${this.baseUrl}/register-manager`;
      payload = {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        warehouseId: userData.warehouseId,
        role: roleWithPrefix
      };
    } else if (userData.role === 'SALES') {
      endpoint = `${this.baseUrl}/register-sales`;
      payload = {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: roleWithPrefix
      };
    } else if (userData.role === 'AUDITOR') {
      endpoint = `${this.baseUrl}/register-auditor`;
      payload = {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: roleWithPrefix
      };
    } else if (userData.role === 'ADMIN') {
      endpoint = `${this.baseUrl}/register-admin`;
      payload = {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: roleWithPrefix
      };
    }

    return this.http.post(endpoint, payload, { responseType: 'text' });
  }

  /**
   * Login user with email & password
   * Stores JWT token, user info, and role in localStorage
   */
  async loginUser(email: string, password: string): Promise<UserData | null> {
    const payload = { username: email, password };
    try {
      const response: any = await this.http.post(`${this.baseUrl}/login`, payload).toPromise();

      if (response && response.token) {
        // Store token and user info in localStorage
        localStorage.setItem('token', response.token);
        localStorage.setItem('email', response.email);
        localStorage.setItem('name', response.name);

        const role = this.getRoleFromToken(response.token);
        localStorage.setItem('role', role);

        // Build user object
        const user: UserData = {
          id: response.id || 0,
          name: response.name,
          email: response.email,
          password: '', // Not needed after login
          role: role
        };

        this.setCurrentUser(user); // Update BehaviorSubject
        return user;
      }

      return null;
    } catch (error) {
      console.error('❌ Login failed:', error);
      throw error;
    }
  }

  /** ----------------- Token utilities ----------------- */

  /** Get JWT token from localStorage */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /** Get user role from JWT token */
  getRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role?.replace('ROLE_', '') || null;
    } catch {
      return null;
    }
  }

  /** Extract role from JWT token */
  private getRoleFromToken(token: string): string {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role?.replace('ROLE_', '').toUpperCase() || '';
    } catch {
      return '';
    }
  }

  /** Role checks */
  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  isUser(): boolean {
    return this.getRole() === 'USER';
  }

  /** Check if user is logged in */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /** ----------------- Current user handling ----------------- */

  /** Get current user from BehaviorSubject */
  getCurrentUser(): UserData | null {
    return this.currentUserSubject.value;
  }

  /** Get current user as observable */
  getCurrentUser$(): Observable<UserData | null> {
    return this.currentUser$;
  }

  /** Update current user in BehaviorSubject and save to localStorage */
  setCurrentUser(user: UserData): void {
    this.currentUserSubject.next(user);
    this.saveCurrentUser(user);
  }

  /** Load current user from localStorage on service init */
  private loadCurrentUser(): void {
    try {
      const storedUser = localStorage.getItem('current_user');
      if (storedUser) {
        this.currentUserSubject.next(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading current user:', error);
    }
  }

  /** Save current user to localStorage */
  private saveCurrentUser(user: UserData): void {
    try {
      localStorage.setItem('current_user', JSON.stringify(user));
    } catch (error) {
      console.error('Error saving current user:', error);
    }
  }

  /** ----------------- Logout ----------------- */

  /** Logout user: clear storage, BehaviorSubject, and navigate to login */
  logout(): void {
    this.currentUserSubject.next(null);
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  /** ----------------- Admin tools ----------------- */

  /** Get all users (Admin only) */
  getAllUsers(): Observable<UserData[]> {
    return this.http.get<UserData[]>(`${this.baseUrl}/users`);
  }

  /** Get currently stored user object from localStorage */
  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  /** Delete user by ID (Admin only) */
  deleteUser(id: number) {
    return this.http.delete(`${this.baseUrl}/users/${id}`, this.getAuthHeaders());
  }

  /** Export users data as file */
  exportUsersData(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/users/export`, { responseType: 'blob' });
  }

  /** Clear all users data */
  clearAllData(): Observable<any> {
    return this.http.delete(`${this.baseUrl}/users`);
  }

  /** ----------------- User check tools ----------------- */

  /** Get user by email */
  getUserByEmail(email: string): Observable<UserData> {
    return this.http.get<UserData>(`${this.baseUrl}/users/${email}`);
  }

  /** Check if user exists by email */
  userExists(email: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.baseUrl}/users/exists/${email}`);
  }

  /** Update user (excluding password in payload) */
  updateUser(userData: Partial<UserData>): Observable<string> {
    const { password, ...payload } = userData;
    return this.http.put(`${this.baseUrl}/users/${userData.id}`, payload, {
      responseType: 'text',
      ...this.getAuthHeaders()
    });
  }

  /** ----------------- Manager registration ----------------- */

  /** Register manager with warehouse ID */
  registerManager(userData: UserData & { warehouseId: number }): Observable<string> {
    const payload = {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      warehouseId: userData.warehouseId
    };
    return this.http.post(`${this.baseUrl}/register-manager`, payload, { responseType: 'text' });
  }

  /** Get user role (from BehaviorSubject or fallback to localStorage) */
  getUserRole(): string {
    const currentUser = this.currentUserSubject.value;
    if (currentUser?.role) return currentUser.role;

    const role = localStorage.getItem('role');
    return role ? role.toUpperCase() : '';
  }
}
