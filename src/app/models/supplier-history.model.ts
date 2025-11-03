export class SupplierHistory {
    id: number | undefined;
  supplierId!: number;
  action: string | undefined;        // "CREATED", "UPDATED", "DELETED"
  oldData: string | undefined;       // JSON string
  newData: string | undefined;       // JSON string
  changedBy: string | undefined;
  changedAt: string | undefined;     // ISO date string
}
