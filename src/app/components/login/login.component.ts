import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email = '';              // ✅ Stores email input
  password = '';           // ✅ Stores password input
  isLoggingIn = false;     // ✅ Flag to indicate login in progress (disable button, show loader)
  showPassword = false;    // ✅ Toggle password visibility

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  /**
   * Toggle password visibility
   */
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  /**
   * Main login function
   * - Validates inputs
   * - Calls AuthService to authenticate
   * - Stores user in service
   * - Redirects based on role
   */
  async login() {
    if (!this.email || !this.password) {
      Swal.fire('Error!', 'Please enter both email and password', 'error');
      return;
    }

    this.isLoggingIn = true;

    try {
      const user = await this.authService.loginUser(this.email, this.password);

      if (user) {
        // ✅ Store logged-in user
        this.authService.setCurrentUser(user);

        // ✅ Success message
        Swal.fire('✅ Success', `Login successful! Welcome, ${user.name}`, 'success');

        // ✅ Debug log to verify role
        console.log('User role:', user.role);

        // ✅ Role-based redirection
        switch (user.role) {
          case 'ADMIN':
            this.router.navigate(['/dashboard/admin']); // Admin dashboard
            break;

          case 'CUSTOMER':
            this.router.navigate(['/dashboard/user']); // User dashboard
            break;

          case 'MANAGER':
            this.router.navigate(['/manager']); // Manager dashboard
            break;

          // Additional roles (if needed) can be added here
          // case 'SALES':
          // case 'AUDITOR':
          // case 'CUSTOMER':
          //   this.router.navigate(['/catalog']);
          //   break;

          default:
            Swal.fire('Warning!', 'Unknown user role. Redirecting to login.', 'warning');
            this.router.navigate(['/login']);
            break;
        }
      } else {
        Swal.fire('Error!', 'Invalid email or password', 'error');
      }
    } catch (error) {
      console.error('Login error:', error);
      Swal.fire('Error!', 'Login failed. Please try again.', 'error');
    } finally {
      this.isLoggingIn = false; // ✅ Reset loader flag
    }
  }

  /**
   * Navigate to Forget Password page
   */
  goToForget() {
    console.log('Navigating to /forget page...');
    this.router.navigate(['/forget']);
  }

  /**
   * Navigate to Registration page
   */
  register() {
    this.router.navigate(['/register']);
  }

  // Optional: Forgot password via prompt (commented out)
  // forgotPassword() {
  //   const email = prompt('Enter your email to reset password:');
  //   if (email) {
  //     this.authService.getUserByEmail(email).subscribe({
  //       next: () => alert(`Password reset link sent to ${email}`),
  //       error: () => alert('No user found with that email.')
  //     });
  //   }
  // }
}
