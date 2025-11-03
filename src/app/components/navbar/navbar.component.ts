import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {

  constructor(private router: Router, private location: Location) {}

  /**
   * Navigate to Login page
   * Logs the action for debugging
   */
  goToLogin() {
    console.log('Login button clicked');
    this.router.navigate(['/login']);
  }

  /**
   * Navigate to Wishlist page
   * Logs the action for debugging
   */
  goToWishlist() {
    console.log('Wishlist button clicked');
    this.router.navigate(['/wishlist']);
  }

  /**
   * Navigate to Cart page
   * Logs the action for debugging
   */
  goToCart() {
    console.log('Cart button clicked');
    this.router.navigate(['/cart']);
  }

  /**
   * Navigate back in history
   * Logs the action for debugging
   */
  goBack() {
    console.log('Back button clicked');
    this.location.back();
  }

}
