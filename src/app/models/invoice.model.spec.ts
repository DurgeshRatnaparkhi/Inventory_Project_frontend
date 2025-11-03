import { Invoice } from './invoice.model';

describe('Invoice', () => {
  it('should create an instance', () => {
    const invoice: Invoice = {
      id: 1,
      orderId: 1,
      invoiceNo: 'INV001',
      orderNo: 'ORD001',
      customerName: 'Test Customer',
      customerEmail: 'test@example.com',
      supplierName: 'Test Supplier',
      createdAt: '2023-01-01T00:00:00Z',
      paymentStatus: 'Paid',
      products: [],
      subtotal: 100,
      tax: 10,
      grandTotal: 110
    };
    expect(invoice).toBeTruthy();
  });
});
