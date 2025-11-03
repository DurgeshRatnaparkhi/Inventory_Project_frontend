export interface InvoiceProduct {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
}

export interface Invoice {
  id: number;
  orderId: number;
  invoiceNo: string;
  orderNo: string;              // can be empty string if not assigned
  customerName?: string;
  customerEmail?: string;
  supplierName?: string;
  createdAt: string;            // ISO string
  paymentStatus: string;
  products: InvoiceProduct[];   // always initialized to []
  subtotal: number;
  tax: number;
  grandTotal: number;
}
