import { InvoiceItem } from '../invoice-item/invoice-item.module';

export interface PurchaseInvoice {
  id?: number;
  invoiceNo: string;
  supplierName: string;
  sentTo: string;
  date: string;
  subtotal: number;
  tax: number;
  grandTotal: number;
  paymentStatus: string;
  items: InvoiceItem[];
}
export type { InvoiceItem };

