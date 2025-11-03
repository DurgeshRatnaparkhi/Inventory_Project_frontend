export class Warehouse {

  id?: number;
  name: string="";
  code: string="";
  location: string="";
  city: string="";
 state: string="";
  stock?: number;
  managerId?: number;
  managerName?: string = "";

    showStock?: boolean;

  // Optional array to hold actual stock items if needed
  stockEntries?: {
availableStock: any;
sku: any;
    id: number;
    productName: string;
    quantity: number;
    price: number;
  }[];
}
