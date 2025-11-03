import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-reset-password.component',
  standalone: false,
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css',
})
export class ResetPasswordComponent implements OnInit {

  // The email of the user whose password is being reset (from query params)
  email: string = '';

  // Password fields
  newPassword: string = '';
  confirmPassword: string = '';

  // Timer for link expiration
  minutesLeft: number = 5;
  secondsLeft: number = 0;
  intervalId: any;
  formExpired: boolean = false;

  // Toggle flags for password visibility
  showPassword: any;
  showNewPassword: boolean = false;       // 👁️ toggle for new password
  showConfirmPassword: boolean = false;   // 👁️ toggle for confirm password

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get email from query params
    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || '';
    });

    // Start countdown timer (5 minutes)
    this.startCountdown(5);
  }

  /**
   * Toggle the visibility of the current password input
   */
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  /**
   * Toggle visibility of confirm password input
   */
  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  /**
   * Toggle visibility of new password input
   */
  toggleNewPasswordVisibility(): void {
    this.showNewPassword = !this.showNewPassword;
  }

  /**
   * Start a countdown timer (minutes)
   */
  startCountdown(minutes: number) {
    let totalSeconds = minutes * 60;
    this.updateTimerDisplay(totalSeconds);

    this.intervalId = setInterval(() => {
      totalSeconds--;
      this.updateTimerDisplay(totalSeconds);

      if (totalSeconds <= 0) {
        clearInterval(this.intervalId);
        this.formExpired = true; // Mark form as expired
      }
    }, 1000);
  }

  /**
   * Update minutesLeft and secondsLeft for UI display
   */
  updateTimerDisplay(totalSeconds: number) {
    this.minutesLeft = Math.floor(totalSeconds / 60);
    this.secondsLeft = totalSeconds % 60;
  }

  /**
   * Reset password handler
   */
  onResetPassword() {
    // Prevent submission if link has expired
    if (this.formExpired) {
      Swal.fire('❌ Error', 'Password reset link has expired.', 'error');
      return;
    }

    // Validate new password length
    if (!this.newPassword || this.newPassword.length < 8) {
      Swal.fire('❌ Error', 'Please enter a valid strong password.', 'error');
      return;
    }

    const payload = {
      email: this.email,
      newPassword: this.newPassword
    };

    // Call backend API to reset password
    this.http.post('http://localhost:8080/api/forgot-password/reset-password', payload, { responseType: 'text' })
      .subscribe({
        next: () => {
          clearInterval(this.intervalId); // Stop countdown
          Swal.fire('✅ Success', 'Password reset successful!', 'success');
          this.router.navigate(['/']); // Redirect to home/login
        },
        error: () => {
          Swal.fire('❌ Error', 'Failed to reset password.', 'error');
        }
      });
  }
}
