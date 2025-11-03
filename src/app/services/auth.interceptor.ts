import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * HTTP Interceptor to automatically add JWT token to outgoing requests
 * Ensures secure endpoints receive Authorization header without manual addition
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  /**
   * Inject AuthService to access stored JWT token
   */
  constructor(private authService: AuthService) {}

  /**
   * Intercepts all outgoing HTTP requests
   * @param req - Original HTTP request
   * @param next - HTTP handler to pass the request forward
   * @returns Observable<HttpEvent<any>> - Response observable
   */
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Get JWT token from AuthService
    const token = this.authService.getToken();

    if (token) {
      // If token exists, clone the request and add Authorization header
      const cloned = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}` // Attach token in Bearer format
        }
      });

      // Pass cloned request with token to next handler
      return next.handle(cloned);
    }

    // If no token, forward the original request unmodified
    return next.handle(req);
  }
}
