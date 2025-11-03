export interface ProductOrder {
  productId: number;
  warehouseId: number;
  quantity: number;
   // ✅ optional field for UI use
  selectedQty?: number;
   
}

export interface Order {
  id?: number;
  customerId: number;
  products: ProductOrder[]; // ✅ replace single product fields
  status?: string;
  createdAt?: string;
}
