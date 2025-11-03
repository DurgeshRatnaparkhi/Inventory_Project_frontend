import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserData } from '../../models/userdata';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  // Model for the registration form
  userData: UserData = {
    id: 0,
    name: '',
    email: '',
    password: '',
    role: 'CUSTOMER' // ✅ Role must be selected from dropdown
  };

  confirmPassword: string = ''; // Field to confirm password
  isSubmitting: boolean = false; // Tracks form submission state

  // Flags to show/hide password inputs
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(private userService: AuthService, private router: Router) {}

  /**
   * Toggle visibility of the password input
   */
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  /**
   * Toggle visibility of the confirm password input
   */
  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  /**
   * Submit registration form
   */
  register() {
    // Basic client-side validation
    if (!this.userData.name || !this.userData.email || !this.userData.role) {
      Swal.fire('❌ Error', 'Please fill all required fields', 'error');
      return;
    }

    // Check if passwords match
    if (this.userData.password !== this.confirmPassword) {
      Swal.fire('❌ Error', 'Passwords do not match', 'error');
      return;
    }

    this.isSubmitting = true;

    // Call AuthService to register user
    this.userService.registerUser(this.userData).subscribe({
      next: (res: any) => {
        // Display success message from backend
        const msg = typeof res === 'string' ? res : res.message || 'User registered successfully';
        Swal.fire('✅ Success', msg, 'success');
        this.isSubmitting = false;

        // Redirect to login page after registration
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        this.isSubmitting = false;

        // Display backend error message if available
        if (error.status === 400 && typeof error.error === 'string') {
          Swal.fire('❌ Error', error.error, 'error');
        } else {
          Swal.fire('❌ Error', 'An error occurred during registration.', 'error');
        }
      }
    });
  }

  /**
   * Navigate back to login page
   */
  goBack() {
    this.router.navigate(['/login']);
  }

  /**
   * Button text dynamically changes during submission
   */
  get submitButtonText(): string {
    return this.isSubmitting ? 'Creating Account...' : 'Create Account';
  }
}
