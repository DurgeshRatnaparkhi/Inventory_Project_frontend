import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-forget',
  standalone: false,
  templateUrl: './forget.component.html',
  styleUrls: ['./forget.component.css'],
})
export class ForgetComponent {
  // Two-way bound to email input in template
  email: string = '';

  constructor(private http: HttpClient, private router: Router) {}

  /**
   * Trigger forgot password process
   * - Validates email is entered
   * - Sends POST request to backend to send OTP
   * - On success, navigates to verify page with email as query param
   */
  onForgotPassword() {
    // ✅ Client-side validation: email required
    if (!this.email) {
      Swal.fire('❌ Error', 'Please enter an email.', 'error');
      return;
    }

    // ✅ Payload to backend
    const payload = { email: this.email };

    // ✅ Send POST request to trigger OTP
    this.http.post('http://localhost:8080/api/forgot-password/send-otp', payload, { responseType: 'text' })
      .subscribe({
        next: (res) => {
          // ✅ Success alert
          Swal.fire('✅ Success', 'OTP sent to your email!', 'success');
          console.log(res);

          // ✅ Navigate to verification page with email
          this.router.navigate(['/verify'], { queryParams: { email: this.email } });
        },
        error: (err) => {
          // ✅ Error handling
          Swal.fire('❌ Error', 'Failed to send OTP', 'error');
          console.error(err);
        }
      });
  }
}
