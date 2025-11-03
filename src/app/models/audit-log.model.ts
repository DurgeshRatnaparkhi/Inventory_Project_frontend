export interface AuditLog {
  id: number;
  entityName: string;
  action: string;
  userId: number;
  productId: number;
  warehouseId: number;
  quantity: number;
  timestamp: string;
  username: string;       // previously userId
  productName: string;    // previously productId
  warehouseName: string;
}
