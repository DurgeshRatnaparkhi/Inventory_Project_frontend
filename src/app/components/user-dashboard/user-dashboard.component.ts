import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-dashboard',
  standalone: false,
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css'] // ✅ fixed `styleUrl` → `styleUrls`
})
export class UserDashboardComponent {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  /**
   * 🔹 Logs out the current user after showing a confirmation dialog.
   * If the user confirms, the session is cleared and redirected to login page.
   */
  logout() {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will be logged out!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, log me out!'
    }).then((result) => {
      // ✅ Proceed only if user clicks confirm
      if (result.isConfirmed) {
        // 🔹 Call AuthService to clear session data (e.g. tokens, user info)
        this.authService.logout();

        // 🔹 Redirect user to login page
        this.router.navigate(['/login']);
      }
    });
  }
}
