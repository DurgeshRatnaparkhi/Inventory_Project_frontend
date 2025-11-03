import { Component, computed } from '@angular/core';
import Swal from 'sweetalert2';

/** Interface defining the structure of a cart item */
interface CartItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  quantity: number;
}

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent {
  /** Sample cart items pre-filled */
  cartItems: CartItem[] = [
    {
      id: 1,
      name: 'Wireless Bluetooth Headphones',
      description: 'High-quality wireless headphones with noise cancellation',
      price: 89.99,
      image: 'https://via.placeholder.com/150x150/7474e9/ffffff?text=Headphones',
      quantity: 1
    },
    {
      id: 2,
      name: 'Smart Fitness Watch',
      description: 'Track your fitness goals with this advanced smartwatch',
      price: 199.99,
      image: 'https://via.placeholder.com/150x150/5a5ad1/ffffff?text=Watch',
      quantity: 2
    },
    {
      id: 3,
      name: '4K Ultra HD Smart TV - 55"',
      description: 'Crystal clear 4K resolution with built-in streaming apps and voice control',
      price: 799.99,
      image: 'https://via.placeholder.com/150x150/9C27B0/ffffff?text=Smart+TV',
      quantity: 1
    }
  ];

  /** Computed property: subtotal = sum of (price * quantity) for all items */
  subtotal = computed(() => {
    return this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  });

  /** Computed property: tax = 8% of subtotal */
  tax = computed(() => {
    return this.subtotal() * 0.08;
  });

  /** Computed property: total = subtotal + tax */
  total = computed(() => {
    return this.subtotal() + this.tax();
  });

  /** Increase quantity of a given cart item */
  increaseQuantity(item: CartItem) {
    item.quantity++;
  }

  /** Decrease quantity of a given cart item (min 1) */
  decreaseQuantity(item: CartItem) {
    if (item.quantity > 1) {
      item.quantity--;
    }
  }

  /** Remove a cart item completely from cart */
  removeFromCart(item: CartItem) {
    this.cartItems = this.cartItems.filter(cartItem => cartItem.id !== item.id);
  }

  /** Checkout function: show a SweetAlert with total amount */
  checkout() {
    Swal.fire('🛒 Checkout', `Proceeding to checkout... Total: $${this.total().toFixed(2)}`, 'info');
  }
}
