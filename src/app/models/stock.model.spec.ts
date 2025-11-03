import { Stock } from './stock.model';

describe('Stock', () => {
  it('should create an instance', () => {
    const stock: Stock = {
      id: 1,
      productId: 1,
      productName: 'Test Product',
      sku: 'TEST001',
      price: 100,
      description: 'Test description',
      warehouseId: 1,
      warehouseName: 'Test Warehouse',
      warehouseQuantity: 50,
      availableStock: 50
    };
    expect(stock).toBeTruthy();
  });
});
