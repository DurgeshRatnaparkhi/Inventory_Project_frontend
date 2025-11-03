import { Component, OnInit } from '@angular/core';
import { InvoiceService } from '../../../../services/invoice.service';
import { Invoice } from '../../../../models/invoice.model';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-invoice-list',
  standalone:false,
  templateUrl: './invoice-list.component.html',
  styleUrls: ['./invoice-list.component.css']
})
export class InvoiceListComponent implements OnInit {

  invoices: Invoice[] = [];
  selectedInvoiceId?: number;

  constructor(private invoiceService: InvoiceService, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.loadInvoices();

    // Check query param for selected invoice
    this.route.queryParamMap.subscribe(params => {
      const orderIdParam = params.get('orderId');
      if (orderIdParam) {
        this.selectedInvoiceId = Number(orderIdParam);
      }
    });
  }

  loadInvoices(): void {
    this.invoiceService.getAllInvoices().subscribe({
      next: res => this.invoices = res,
      error: err => console.error('Failed to load invoices', err)
    });
  }

  viewInvoice(invoiceId: number): void {
    this.selectedInvoiceId = invoiceId;
  }

  closeInvoiceView(): void {
    this.selectedInvoiceId = undefined;
  }
}
