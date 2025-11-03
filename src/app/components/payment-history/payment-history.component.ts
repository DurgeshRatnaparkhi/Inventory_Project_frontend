import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentService } from '../../services/payment.service';

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment-history.component.html',
  styleUrls: ['./payment-history.component.css']
})
export class PaymentHistoryComponent implements OnInit {

  paymentHistory: any[] = [];
  loading: boolean = true;
  error: string = '';

  constructor(private paymentService: PaymentService) {}

  ngOnInit(): void {
    this.fetchPaymentHistory();
  }

  fetchPaymentHistory(): void {
    this.paymentService.getPaymentHistory().subscribe({
      next: (data) => {
        this.paymentHistory = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message || 'Error fetching payment history';
        this.loading = false;
      }
    });
  }
}
