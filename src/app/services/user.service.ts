import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

/**
 * Interface representing a user object in the system
 */
export interface UserData {
  warehouseId: any; // Optional: for manager or warehouse association
  id?: number;      // Optional: User ID
  email: string;    // User email
  name: string;     // User name
  password: string; // User password
  role: 'ADMIN' | 'USER' | 'MANAGER' | 'SALES' | 'AUDITOR' | 'CUSTOMER'; // Role-based access
}

/**
 * Service for managing users
 * Handles registration, login, logout, role checks, CRUD operations
 */
@Injectable({
  providedIn: 'root' // Singleton service, available app-wide
})
export class UserService {

  /** Backend endpoints */
  private authUrl = 'http://localhost:8080/api/auth';
  private usersUrl = 'http://localhost:8080/api/users';

  /** BehaviorSubject to store current user state */
  private currentUserSubject = new BehaviorSubject<UserData | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadCurrentUser(); // Load stored user from localStorage on service initialization
  }

  /**
   * Helper method to generate HTTP headers with JWT token for secure endpoints
   * @returns Headers object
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
   * Register a new user
   * @param user - User object
   * @returns Observable<any> - backend response as text
   */
  registerUser(user: UserData): Observable<any> {
    const { id, ...payload } = user;
    const registerPayload = { ...payload, username: payload.email }; // Backend expects 'username' field

    console.log('Register payload:', registerPayload);

    return this.http.post(`${this.authUrl}/register-user`, registerPayload, {
      responseType: 'text'
    }).pipe(
      catchError(error => {
        console.error('Backend error response:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Login user and store token + user details
   * @param email - User email
   * @param password - User password
   * @returns Promise<any> - Login response containing JWT
   */
  async loginUser(email: string, password: string): Promise<any> {
    const loginPayload = { username: email, password: password };

    try {
      const response: any = await this.http.post(`${this.authUrl}/login`, loginPayload).toPromise();

      // Store token and user info in localStorage
      localStorage.setItem('token', response.token);
      localStorage.setItem('email', response.email);
      localStorage.setItem('name', response.name);
      localStorage.setItem('role', response.role);

      // Create UserData object
      const user: UserData = {
        id: response.id,
        name: response.name,
        email: response.email,
        password: '',
        role: response.role,
        warehouseId: undefined
      };

      this.currentUserSubject.next(user); // Update BehaviorSubject
      this.saveCurrentUser(user);         // Persist in localStorage

      return response;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /** Logout the current user */
  logoutUser(): void {
    this.currentUserSubject.next(null);
    localStorage.clear();
  }

  /** Get the current logged-in user */
  getCurrentUser(): UserData | null {
    return this.currentUserSubject.value;
  }

  /** Role checks */
  isAdmin(): boolean {
    return localStorage.getItem('role') === 'ADMIN';
  }

  isUser(): boolean {
    return localStorage.getItem('role') === 'USER';
  }

  getUserRole(): string | null {
    return localStorage.getItem('role');
  }

  /** Check if user is logged in */
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  /** Get JWT token */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /** Fetch all users */
  getAllUsers(): Observable<UserData[]> {
    return this.http.get<UserData[]>(this.usersUrl, this.getAuthHeaders());
  }

  /** Delete a user by ID */
  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.usersUrl}/${id}`, this.getAuthHeaders());
  }

  /** Fetch a user by email */
  getUserByEmail(email: string): Observable<UserData> {
    return this.http.get<UserData>(`${this.usersUrl}/email/${email}`, this.getAuthHeaders());
  }

  /** Update user (excluding password) */
  updateUser(userData: Partial<UserData>): Observable<string> {
    const { password, ...payload } = userData;
    return this.http.put(`${this.usersUrl}/${userData.id}`, payload, {
      responseType: 'text',
      ...this.getAuthHeaders()
    });
  }

  /** Load user from localStorage */
  private loadCurrentUser(): void {
    try {
      const storedUser = localStorage.getItem('current_user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        this.currentUserSubject.next(user);
      }
    } catch (error) {
      console.error('Error loading current user:', error);
    }
  }

  /** Register a manager user with warehouse assignment */
  registerManager(user: UserData & { warehouseId: number }): Observable<any> {
    const payload = {
      name: user.name,
      email: user.email,
      password: user.password,
      warehouseId: user.warehouseId
    };
    return this.http.post(`${this.authUrl}/register-manager`, payload, { responseType: 'text' });
  }

  /** Save current user in localStorage */
  private saveCurrentUser(user: UserData): void {
    try {
      localStorage.setItem('current_user', JSON.stringify(user));
    } catch (error) {
      console.error('Error saving current user:', error);
    }
  }
}
