export interface Stock {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  price: number;
  description: string;
  warehouseId: number;
  warehouseName: string;
  warehouseQuantity: number;
  availableStock: number;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
  isEditing?: boolean;
  updatedQuantity?: number;

}