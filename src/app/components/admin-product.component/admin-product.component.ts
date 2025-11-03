import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { AdminProductService, Product } from '../../services/admin-product.service';
import { AdminCategoryService, CategoryDto } from '../../services/admin-category.service';
import { WarehouseService } from '../../services/warehouse.service';
import { SupplierService } from '../../services/supplier.service';
import { Warehouse } from '../../models/warehouse';
import { Supplier } from '../../models/Supplier.Model';
import Swal from 'sweetalert2';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-product',
  standalone: false,
  templateUrl: './admin-product.component.html',
  styleUrls: ['./admin-product.component.css']
})
export class AdminProductComponent implements OnInit {
  // ====== DATA ARRAYS ======
  products: Product[] = [];               // Stores all loaded products
  categories: CategoryDto[] = [];         // For dropdown category list
  warehouses: Warehouse[] = [];           // For dropdown warehouse list
  suppliers: Supplier[] = [];             // For dropdown supplier list

  // ====== NEW / EDIT PRODUCT FORM MODEL ======
  newProduct: Product = {
    name: '',
    description: '',
    sku: '',
    price: null,
    stock: null,
    unit: '',
    categoryId: 0,
    warehouseId: 0,
    supplierId: 0
  };

  editMode = false;        // Flag to track edit mode
  editId: number | null = null;  // Currently edited product ID
  showAddForm = false;     // Controls whether add/edit form is shown

  // ====== SEARCH & FILTER ======
  searchQuery = '';
  fromDate?: string;
  toDate?: string;
  size = 10;
  showMessage = false;     // For showing empty/error messages
  message = '';

  // ====== PRODUCT HISTORY ======
  productHistory: any[] = [];        // Single product history
  showHistoryModal = false;
  historyProductName = '';

  allProductHistory: any[] = [];     // All products history
  showAllHistory: boolean = false;

  // ====== PAGINATION ======
  paginatedProducts: Product[] = [];
  page = 0;                // Current page (0-based)
  pageSize = 10;           // Rows per page
  totalPages = 0;          // Total pages available

  isSearching: boolean = false;      // Track if currently searching

  jumpPage: number | null = null;    // For manual jump to page input

  constructor(
    private productService: AdminProductService,
    private categoryService: AdminCategoryService,
    private warehouseService: WarehouseService,
    private supplierService: SupplierService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  // ====== INIT ======
  ngOnInit(): void {
    this.loadProducts();      // Load products on start
    this.loadDropdownData();  // Load dropdown data (category, supplier, warehouse)
  }

  /** Load products with role-based filtering and proper pagination */
loadProducts(page: number = 0): void {
  this.isSearching = false;
  const role = this.authService.getRole(); // "ADMIN" or "MANAGER"

  if (role === 'MANAGER') {
    // For manager, fetch ALL products first
    this.productService.getAllProductsNoPagination().subscribe({
      next: (allProducts) => {
        // Get manager's warehouse IDs
        this.warehouseService.getMyWarehouses().subscribe({
          next: (data: any) => {
            const myWarehouseIds = (data.content || data).map((w: any) => w.id);

            // Filter products belonging to manager's warehouses
            this.products = allProducts.filter(p => myWarehouseIds.includes(p.warehouseId));

            // Frontend pagination
            this.totalPages = Math.ceil(this.products.length / this.pageSize) || 1;
            this.page = page;
            const start = page * this.pageSize;
            const end = start + this.pageSize;
            this.paginatedProducts = this.products.slice(start, end);

            // Empty message
            this.showMessage = this.paginatedProducts.length === 0;
            if (this.showMessage) this.message = 'No products available.';
          },
          error: (err) => {
            console.error('Failed to get manager warehouses:', err);
            this.products = [];
            this.paginatedProducts = [];
            this.showMessage = true;
            this.message = 'No products available.';
          }
        });
      },
      error: (err) => {
        console.error('Failed to fetch all products:', err);
        this.products = [];
        this.paginatedProducts = [];
        this.showMessage = true;
        this.message = 'No products available.';
      }
    });
  } else {
    // ADMIN: use backend pagination directly
    this.productService.getProductsPaged(page, this.pageSize).subscribe({
      next: (response: any) => {
        this.products = response.content || [];
        this.totalPages = response.totalPages || 1;
        this.page = page;
        this.paginatedProducts = this.products;
        this.showMessage = this.products.length === 0;
        if (this.showMessage) this.message = 'No products available.';
      },
      error: (err) => {
        console.error(err);
        this.products = [];
        this.paginatedProducts = [];
        this.showMessage = true;
        this.message = 'Failed to load products.';
      }
    });
  }
}

  /** Load dropdowns for categories, warehouses, and suppliers */
  loadDropdownData(): void {
    // Load categories
    this.categoryService.getAllCategories().subscribe({
      next: (data) => (this.categories = data),
      error: (err) => console.error('Error loading categories:', err)
    });

    // Load warehouses based on role
    const role = this.authService.getRole(); // "ADMIN" or "MANAGER"
    const warehouseObservable = role === 'MANAGER'
      ? this.warehouseService.getMyWarehouses()
      : this.warehouseService.getWarehouse();

    warehouseObservable.subscribe({
      next: (data: any) => {
        this.warehouses = data.content || data; // Handle both paginated or plain arrays
        console.log('Warehouses loaded:', this.warehouses);
      },
      error: (err) => console.error('Error loading warehouses:', err)
    });

    // Load all suppliers
    this.supplierService.getAllSuppliers().subscribe({
      next: (sups) => (this.suppliers = sups),
      error: (err) => console.error('Error loading suppliers:', err)
    });
  }

  /** Search products using search query and optional date range */
  searchProducts(page: number = 0): void {
    this.isSearching = true;
    this.showMessage = false;
    this.message = '';

    this.productService.searchProducts(
      this.searchQuery,
      page,
      this.pageSize,
      this.fromDate,
      this.toDate
    ).subscribe({
      next: (response: any) => {
        // Ensure response is always an array
        this.products = Array.isArray(response) ? response : response.content || [];

        // Handle empty search results
        if (this.products.length === 0) {
          this.showMessage = true;
          this.message = '⚠️ No products found for given filters.';
        } else {
          this.showMessage = false;
        }

        // Update pagination from backend response
        this.totalPages = response.totalPages || Math.ceil(this.products.length / this.pageSize) || 1;
        this.page = page;
        this.paginatedProducts = this.products;
      },
      error: () => {
        this.showMessage = true;
        this.message = '❌ Failed to fetch products.';
        this.isSearching = false;
      }
    });
  }

  /** Show product list view */
  showProductList(): void {
    this.isSearching = false;
    this.showAddForm = false;
    this.showAllHistory = false;
    this.resetForm();
    this.loadProducts();
  }

  /** Show add product form */
  showAddProductForm(): void {
    this.showAddForm = true;
    this.resetForm();
  }

  /** After save success handler (for add/update) */
  private afterSave(title: string, text: string): void {
    this.resetForm();
    this.loadProducts();
    this.showAddForm = false;
    Swal.fire({
      icon: 'success',
      title,
      text,
      timer: 2000,
      showConfirmButton: false
    });
  }

  /** Edit product (populate form with existing data) */
  editProduct(product: Product): void {
    this.newProduct = {
      ...product,
      supplierId: (product.suppliers && product.suppliers.length > 0
        ? product.suppliers[0].id
        : product.supplierId) || 0
    };
    this.editId = product.id || null;
    this.editMode = true;
    this.showAddForm = true;
  }

  /** Reset search filters and reload all products */
  resetFilters() {
    this.isSearching = false;
    this.searchQuery = '';
    this.fromDate = '';
    this.toDate = '';
    this.loadProducts(0);
  }

  // ====== PAGINATION CONTROLS ======
  prevPage() {
    if (this.page > 0) {
      if (this.isSearching) {
        this.searchProducts(this.page - 1);
      } else {
        this.loadProducts(this.page - 1);
      }
    }
  }

  nextPage() {
    if (this.page < this.totalPages - 1) {
      if (this.isSearching) {
        this.searchProducts(this.page + 1);
      } else {
        this.loadProducts(this.page + 1);
      }
    }
  }

  goToPage(pageNum: number) {
    if (pageNum < 0) {
      pageNum = 0;
    } else if (pageNum >= this.totalPages) {
      pageNum = this.totalPages - 1;
    }
    if (this.isSearching) {
      this.searchProducts(pageNum);
    } else {
      this.loadProducts(pageNum);
    }
  }

  changePage(newPage: number) {
    this.goToPage(newPage);
  }

  /** Jump to a page number manually entered by user */
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      const targetPage = this.jumpPage - 1; // Convert to 0-based
      if (this.isSearching) {
        this.searchProducts(targetPage);
      } else {
        this.loadProducts(targetPage);
      }
      this.jumpPage = null;
    } else {
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }

  /** Delete product with confirmation */
  deleteProduct(id: number | undefined): void {
    if (!id) return;

    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this product!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.productService.delete(id).subscribe(() => {
          this.loadProducts();
          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'The product has been deleted successfully.',
            timer: 2000,
            showConfirmButton: false
          });
        });
      }
    });
  }

  /** Reset form fields */
  resetForm(): void {
    this.newProduct = {
      name: '',
      description: '',
      sku: '',
      price: null,
      stock: null,
      unit: '',
      warehouseId: 0,
      supplierId: 0,
      categoryId: 0
    };
    this.editMode = false;
    this.editId = null;
  }

  /** Helper to get category name by ID */
  getCategoryName(categoryId: number | undefined): string {
    if (!categoryId) return 'Unknown';
    const category = this.categories.find((c) => c.id === categoryId);
    return category ? category.name : 'Unknown';
  }

  /** Helper to get supplier name(s) from product */
  getSupplierName(product: Product): string {
    if (product.supplierNames && product.supplierNames.length > 0) {
      return product.supplierNames.join(', ');
    }
    if (product.suppliers && product.suppliers.length > 0) {
      return product.suppliers.map(s => s.name).join(', ');
    }
    if (product.supplierId !== undefined && product.supplierId !== 0) {
      const supplier = this.suppliers.find(s => s.id === product.supplierId);
      return supplier ? supplier.name : 'N/A';
    }
    return 'N/A';
  }

  /** Helper to get warehouse name by ID */
  getWarehouseName(warehouseId: number | undefined): string {
    if (!warehouseId) return 'N/A';
    const warehouse = this.warehouses.find((w) => w.id === warehouseId);
    return warehouse ? warehouse.name : 'N/A';
  }

  /** Save product (Add or Update) */
  saveProduct(): void {
    const payload: Product = {
      ...this.newProduct,
      supplierIds: [this.newProduct.supplierId]
    };

    if (this.editMode && this.editId !== null) {
      this.productService.update(this.editId, payload).subscribe(() => {
        this.afterSave('Product Updated!', 'The product has been updated successfully.');
      });
    } else {
      this.productService.add(payload).subscribe(() => {
        this.loadProducts();
        this.afterSave('Product Added!', 'The product has been added successfully.');
      });
    }
  }

  /** Opens new tab with full product history page */
  openHistoryPage() {
    window.open('/product-history', '_blank');
  }

  /** TrackBy function for ngFor (performance optimization) */
  trackByProduct(index: number, product: any): any {
    return product.id;
  }
}
