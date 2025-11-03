import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

declare var bootstrap: any; // ✅ Enables use of Bootstrap modals in TypeScript

@Component({
  selector: 'app-verify',
  standalone: false,
  templateUrl: './verify.component.html',
  styleUrls: ['./verify.component.css'],
})
export class VerifyComponent implements OnInit, OnDestroy {

  // 🔹 User's email (passed via query params)
  email: string = '';

  // 🔹 OTP entered by user
  otp: string = '';

  // 🔹 Timer values for OTP expiration countdown
  minutesLeft: number = 5;
  secondsLeft: number = 0;

  // 🔹 Flags and helper variables
  otpExpired: boolean = false; // Marks OTP as expired after timer ends
  intervalId: any; // Stores the setInterval ID for cleanup

  // 🔹 Messages displayed in modals
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  /**
   * ✅ OnInit: Extracts email from URL query parameters and starts the 5-minute countdown.
   */
  ngOnInit(): void {
    // Get email from query params (e.g., ?email=test@example.com)
    this.route.queryParams.subscribe((params) => {
      this.email = params['email'] || '';
    });

    // Start OTP validity countdown (5 minutes)
    this.startCountdown(5);
  }

  /**
   * ✅ OnDestroy: Clears the interval timer when component is destroyed.
   */
  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  /**
   * 🔹 Starts the countdown timer for OTP expiration.
   * @param minutes Total countdown time in minutes
   */
  startCountdown(minutes: number) {
    let totalSeconds = minutes * 60;
    this.updateTimerDisplay(totalSeconds);

    this.intervalId = setInterval(() => {
      totalSeconds--;
      this.updateTimerDisplay(totalSeconds);

      // Stop timer and mark OTP as expired
      if (totalSeconds <= 0) {
        clearInterval(this.intervalId);
        this.otpExpired = true;
      }
    }, 1000);
  }

  /**
   * 🔹 Updates displayed time in MM:SS format.
   * @param totalSeconds Remaining total seconds
   */
  updateTimerDisplay(totalSeconds: number) {
    this.minutesLeft = Math.floor(totalSeconds / 60);
    this.secondsLeft = totalSeconds % 60;
  }

  /**
   * 🔹 Called when user submits OTP for verification.
   * - Validates input and timer
   * - Sends OTP verification request to backend
   * - Displays modal based on success/failure
   */
  onVerifyOtp(event?: Event) {
    if (event) event.preventDefault(); // Prevent form reload

    // Check if OTP field is empty
    if (!this.otp.trim()) {
      this.errorMessage = 'Please enter OTP.';
      this.showErrorModal();
      return;
    }

    // Check if OTP timer has expired
    if (this.otpExpired) {
      this.errorMessage = 'OTP has expired. Please request a new one.';
      this.showErrorModal();
      return;
    }

    // Payload for backend verification
    const payload = {
      email: this.email,
      otp: this.otp
    };

    // 🔹 Send POST request to verify OTP
    this.http.post('http://localhost:8080/api/forgot-password/verify-otp', payload, { responseType: 'text' })
      .subscribe({
        next: () => {
          // On success: stop timer, show success modal
          clearInterval(this.intervalId);
          this.successMessage = 'OTP Verified Successfully!';
          this.errorMessage = '';
          this.showSuccessModal();
        },
        error: () => {
          // On error: show error modal
          this.errorMessage = 'Invalid or expired OTP.';
          this.successMessage = '';
          this.showErrorModal();
        }
      });
  }

  /**
   * ✅ Displays success modal using Bootstrap.
   * Once closed, redirects user to Reset Password page.
   */
  showSuccessModal() {
    const modalEl = document.getElementById('otpSuccessModal');
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();

      // After closing modal, navigate to reset-password page
      modalEl.addEventListener('hidden.bs.modal', () => {
        this.goToResetPassword();
      }, { once: true });
    }
  }

  /**
   * ✅ Displays error modal for invalid/expired OTP cases.
   */
  showErrorModal() {
    const modalEl = document.getElementById('otpErrorModal');
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
    }
  }

  /**
   * 🔹 Redirects user to Reset Password page with email param.
   * Also removes leftover Bootstrap modal elements from the DOM.
   */
  goToResetPassword() {
    // Remove any modal backdrops
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(b => b.remove());

    // Restore body scroll and modal state
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';

    // Navigate to reset-password page with email in query params
    this.router.navigate(['/reset-password'], { queryParams: { email: this.email } });
  }
}
