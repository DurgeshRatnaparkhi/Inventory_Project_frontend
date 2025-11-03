import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SalesOrdersService, Order } from '../../../services/sales-orders.service';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

/** Interface for product used in UI */
interface ProductUI {
  id: number;           // local UI ID
  productId: number;    // backend product ID
  warehouseId: number;  // backend warehouse ID
  name: string;
  warehouseName: string;
  price?: number;
  stock?: number;
  selected: boolean;    // is product selected for order
  quantity: number;     // selected quantity
}

@Component({
  selector: 'app-update-order-form',
  templateUrl: './update-order-form.component.html',
  styleUrls: ['./update-order-form.component.css'],
  standalone: false
})
export class UpdateOrderFormComponent implements OnInit {
  orderId!: number;        // order to edit
  order: Order | null = null;
  products: ProductUI[] = [];   // products shown in form
  loading = true;               // loading flag
  allProducts: ProductUI[] = []; // all products fetched from backend
  customerName: string = '';     // show only that customer

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private salesOrdersService: SalesOrdersService,
    private http: HttpClient
  ) {}

  /** Angular init hook */
  ngOnInit(): void {
    const paramId = this.route.snapshot.queryParamMap.get('orderId');
    if (!paramId) {
      console.error('No orderId provided');
      this.loading = false;
      return;
    }
    this.orderId = +paramId;

    // ✅ load order first, then fetch products from the same warehouse
    this.loadOrder();
  }

  /** Load order and related products */
  loadOrder() {
    this.salesOrdersService.getOrderById(this.orderId).subscribe(order => {
      this.order = order;
      this.order.customerId = order.customerId;
      this.customerName = (order as any).customerName || '';  // ✅ fix customer display

      // Fetch all products from backend
      let allProducts: any[] = [];
    let currentPage = 0;
    const pageSize = 50; // adjust if needed
      this.http.get<any>(`http://localhost:8080/api/products?page=${currentPage}&size=${pageSize}`).subscribe(response => {
        let allProducts: any[] = [];
        if (Array.isArray(response)) {
          allProducts = response;
        } else if (response && Array.isArray(response.content)) {
          allProducts = response.content;
        }

        // Map backend products to UI-friendly structure
        this.allProducts = allProducts.map((p, idx) => ({
          id: idx + 1,
          productId: p.id,
          warehouseId: p.warehouseId,
          name: p.name,
          warehouseName: p.warehouseName,
          price: p.price,
          stock: p.stock,
          selected: false,
          quantity: 1
        }));

        // Map order items to ProductUI, mark selected products
        const orderedProducts: ProductUI[] = (order as any).items?.map((item: any, idx: number) => {
          const fullProduct = this.allProducts.find(
            p => p.productId === item.productId && p.warehouseId === item.warehouseId
          );

          return {
            id: idx + 1,
            productId: item.productId,
            warehouseId: item.warehouseId,
            name: fullProduct?.name || item.productName,
            warehouseName: fullProduct?.warehouseName || item.warehouseName,
            price: fullProduct?.price || 0,
            stock: fullProduct?.stock || 0,
            selected: true,
            quantity: item.quantity
          };
        }) || [];

        // ✅ Only show products from the same warehouse as existing order
        const warehouseId = orderedProducts.length > 0 ? orderedProducts[0].warehouseId : null;
        if (warehouseId) {
          const warehouseProducts = this.allProducts.filter(p => p.warehouseId === warehouseId);

          // Remaining products from same warehouse, not in order yet
          const remainingProducts = warehouseProducts.filter(p =>
            !orderedProducts.some(op => op.productId === p.productId)
          );

          // Merge ordered + remaining
          this.products = [...orderedProducts, ...remainingProducts];
        } else {
          this.products = [...orderedProducts];
        }

        this.loading = false;
      });
    }, error => {
      console.error('Error loading order:', error);
      Swal.fire('❌ Error', 'Failed to load order details', 'error');
      this.loading = false;
    });
  }

  /** ✅ Toggle product selection */
  toggleProductSelection(product: ProductUI) {
    product.selected = !product.selected;
    if (!product.selected) product.quantity = 1; // reset quantity if unselected
  }

  /** ✅ Increase quantity of selected product */
  increaseQty(product: ProductUI) {
    if (product.selected && product.quantity < (product.stock || 999)) product.quantity++;
  }

  /** ✅ Decrease quantity of selected product */
  decreaseQty(product: ProductUI) {
    if (product.selected && product.quantity > 1) product.quantity--;
  }

  /** ✅ Update order with selected products */
  updateOrder() {
    if (!this.order?.customerId) {
      Swal.fire('⚠️ Warning', 'Customer ID is missing!', 'warning');
      return;
    }

    const updatedProducts = this.products
      .filter(p => p.selected)
      .map(p => ({
        productId: p.productId,
        warehouseId: p.warehouseId,
        quantity: p.quantity
      }));

    const payload = {
      customerId: this.order.customerId,
      products: updatedProducts
    };

    this.salesOrdersService.updateOrder(this.orderId, payload).subscribe({
      next: () => {
        Swal.fire('✅ Success', 'Order updated successfully!', 'success');
        this.router.navigate(['/order-details'], { queryParams: { orderId: this.orderId } });
      },
      error: err => {
        console.error(err);
        Swal.fire('❌ Error', err?.error?.error || 'Failed to update order', 'error');
      }
    });
  }

  /** Cancel update, go back to order details */
  cancel() {
    this.router.navigate(['/order-details'], { queryParams: { orderId: this.orderId } });
  }
}
