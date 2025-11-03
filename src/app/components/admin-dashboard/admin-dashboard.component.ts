import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { Supplier } from '../../models/Supplier.Model';
import { UserData } from '../../models/userdata';
import { Warehouse } from '../../models/warehouse';
import { AdminCategoryService, CategoryDto } from '../../services/admin-category.service';
import { AdminProductService, Product } from '../../services/admin-product.service';
import { AuthService } from '../../services/auth.service';
import { SupplierService } from '../../services/supplier.service';
import { WarehouseService } from '../../services/warehouse.service';

// Define available dashboard sections
type Section = 'dashboard' | 'add-product' | 'add-category' | 'add-role' | 'add-supplier';

@Component({
  selector: 'app-admin-dashboard',
  standalone: false,
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  // Currently active dashboard section
  activeSection: Section = 'dashboard';

  // ===== Dashboard Stats & User Management =====
  productCount = 0;       // total number of products
  categoryCount = 0;      // total number of categories
  users: UserData[] = []; // all users list
  filteredUsers: UserData[] = []; // filtered list for search
  searchTerm: string = ''; // search input text
  selectedUser: UserData | null = null; // selected user for modal view

  // ===== Dropdown Data =====
  categories: CategoryDto[] = [];
  warehouses: Warehouse[] = [];
  suppliers: Supplier[] = [];

  // ===== Product Model =====
  newProduct: {
    id?: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    categoryId: number;
    unit: string;
    supplierId: number;
    warehouseId: number;
  } = { name: '', description: '', price: 0, stock: 0, categoryId: 0, warehouseId: 0, supplierId: 0, unit: 'pcs' };

  // ===== Category Model =====
  newCategory: Partial<CategoryDto> = { name: '' };

  // ===== User Model =====
  newUser: UserData = { id: 0, name: '', email: '', password: '', role: 'CUSTOMER', warehouseId: 0 };
  editMode = false; // true when editing existing user

  // ===== Supplier Model =====
  newSupplier = { name: '', contact: '', email: '', address: '', phone: '' };
  router: any;

  // ===== Constructor: inject services =====
  constructor(
    private ProductService: AdminProductService,
    private CategoryService: AdminCategoryService,
    private authService: AuthService,
    private warehouseService: WarehouseService,
    private supplierService: SupplierService
  ) {}

  // ===== Lifecycle =====
  ngOnInit(): void {
    this.loadStats();         // load product/category counts
    this.loadUsers();         // load users list
    this.loadDropdownData();  // load categories, warehouses, suppliers
  }

  // Switch dashboard section
  setSection(section: Section) {
    this.activeSection = section;
  }

  // ===== Load product & category counts =====
  loadStats(): void {
    this.ProductService.getAllProductsNoPagination().subscribe(products => this.productCount = products.length);
    this.CategoryService.getAllCategories().subscribe(categories => this.categoryCount = categories.length);
  }

  // ===== Load all users =====
  loadUsers(): void {
    this.authService.getAllUsers().subscribe(users => {
      this.users = users;
      this.filteredUsers = [...users]; // clone for search filtering
    });
  }

  /** Filter users by name, email, or role */
  filterUsers() {
    if (!this.searchTerm.trim()) {
      this.filteredUsers = [...this.users];
    } else {
      const q = this.searchTerm.toLowerCase();
      this.filteredUsers = this.users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.role && u.role.toLowerCase().includes(q))
      );
    }
  }

  // ===== Register or Update User =====
  registerUser(): void {
    // Validate form fields
    if (!this.newUser.name || !this.newUser.email || (!this.editMode && !this.newUser.password)) {
      Swal.fire('Error!', 'Please fill in all required fields.', 'error');
      return;
    }

    let payload: any;

    if (this.editMode) {
      // Remove password if editing (not updating password here)
      const { password, ...userWithoutPassword } = this.newUser;
      payload = { ...userWithoutPassword };
    } else {
      // Keep password for new registration
      payload = { ...this.newUser };
    }

    // Handle MANAGER role with warehouse validation
    if (payload.role === 'MANAGER') {
      if (!this.newUser.warehouseId || this.newUser.warehouseId === 0) {
        Swal.fire('Error!', 'Please select a warehouse for Manager.', 'error');
        return;
      }
      // Attach single warehouse ID as expected by backend
      payload.warehouseId = this.newUser.warehouseId;
    }

    // === Update Existing User ===
    if (this.editMode) {
      this.authService.updateUser(payload).subscribe({
        next: () => {
          this.loadUsers();
          this.cancelEdit();
          Swal.fire('✅ Success', 'User updated successfully!', 'success');
        },
        error: (err) => Swal.fire('❌ Error', `Failed to update user: ${err.error || err.message}`, 'error')
      });
    } 
    // === Register New User ===
    else {
      if (payload.role === 'MANAGER') {
        // Register manager
        this.authService.registerManager(payload).subscribe({
          next: () => {
            this.loadUsers();
            this.setSection('dashboard');
            Swal.fire('✅ Success', 'Manager registered successfully!', 'success');
          },
          error: (err) => Swal.fire('❌ Error', `Failed to register manager: ${err.error || err.message}`, 'error')
        });
      } else {
        // Register regular user (CUSTOMER → USER)
        payload.role = payload.role === 'CUSTOMER' ? 'USER' : payload.role;
        this.authService.registerUser(payload).subscribe({
          next: () => {
            this.loadUsers();
            this.setSection('dashboard');
            Swal.fire('✅ Success', 'User registered successfully!', 'success');
          },
          error: (err) => Swal.fire('❌ Error', `Failed to register user: ${err.error || err.message}`, 'error')
        });
      }
    }
  }

  // ===== Edit user =====
  editUser(user: UserData): void {
    this.newUser = { ...user, password: '' }; // clone user, reset password field
    this.editMode = true;
    this.activeSection = 'add-role';
  }

  // ===== Cancel edit mode =====
  cancelEdit(): void {
    this.newUser = { id: 0, name: '', email: '', password: '', role: 'CUSTOMER', warehouseId: 0 };
    this.editMode = false;
    this.setSection('dashboard');
  }

  // ===== Delete a user =====
  deleteUser(id: number | undefined): void {
    if (!id) return;

    Swal.fire({
      title: 'Are you sure?',
      text: 'This will delete the user!',
      icon: 'warning',
      showCancelButton: true
    }).then(result => {
      if (result.isConfirmed) {
        this.authService.deleteUser(id).subscribe({
          next: () => { 
            this.loadUsers(); 
            Swal.fire('Deleted!', 'User deleted successfully!', 'success'); 
          },
          error: (err) => {
            // Handle specific error statuses
            let errorMessage = 'Failed to delete user.';
            if (err.status === 500) errorMessage = 'Server error occurred. Try again later.';
            else if (err.status === 403) errorMessage = 'You do not have permission.';
            else if (err.status === 404) errorMessage = 'User not found.';
            Swal.fire('Error!', errorMessage, 'error');
          }
        });
      }
    });
  }

  // ===== View user details modal =====
  viewUser(user: UserData): void { this.selectedUser = user; }
  closeModal(): void { this.selectedUser = null; }

  // ===== Delete all users =====
  clearAllData(): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will delete all users.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete all!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.clearAllData().subscribe(() => {
          this.users = [];
          Swal.fire('Deleted!', 'All users have been deleted.', 'success');
        });
      }
    });
  }

  // ===== Export data (reloads users on dashboard) =====
  exportData(): void {
    this.activeSection = 'dashboard';
    this.loadUsers();
  }

  // ===== Logout =====
  logout(): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will be logged out!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, log me out!'
    }).then(result => { if (result.isConfirmed) this.authService.logout(); });
  }

  // ===== Save new product =====
  saveProduct(): void {
    // Validate required fields
    if (!this.newProduct.supplierId || !this.newProduct.warehouseId || !this.newProduct.categoryId) {
      Swal.fire('Error!', 'Please select category, supplier and warehouse', 'error');
      return;
    }

    // Prepare payload (backend expects supplierIds array)
    const payload: Product = {
      ...this.newProduct,
      supplierIds: [this.newProduct.supplierId]
    };

    this.ProductService.add(payload).subscribe(() => {
      // Reset form after success
      this.newProduct = { name: '', description: '', price: 0, stock: 0, categoryId: 0, warehouseId: 0, supplierId: 0, unit: 'pcs' };
      this.loadStats();
      this.setSection('dashboard');
      Swal.fire('Success!', 'Product added successfully', 'success');
    });
  }

  // ===== Save new category =====
  saveCategory(): void {
    this.CategoryService.addCategory(this.newCategory as CategoryDto).subscribe(() => {
      this.newCategory = { name: '' };
      this.loadStats();
      this.setSection('dashboard');
      Swal.fire('Success!', 'Category added successfully', 'success');
    });
  }

  // ===== Save new supplier =====
  saveSupplier(): void {
    // Validate supplier fields
    if (!this.newSupplier.name || !this.newSupplier.email) {
      Swal.fire('Error!', 'Supplier name and email are required', 'error');
      return;
    }

    this.supplierService.createSupplier(this.newSupplier).subscribe({
      next: () => { 
        Swal.fire('Success!', 'Supplier added successfully', 'success'); 
        // Reset supplier form and reload list
        this.newSupplier = { name: '', contact: '', email: '', address: '', phone: '' }; 
        this.loadDropdownData();
      },
      error: (err) => Swal.fire('Error!', 'Failed to add supplier', 'error')
    });
  }

  // ===== Load all dropdowns: categories, warehouses, suppliers =====
  private loadDropdownData(): void {
    // Load categories
    this.CategoryService.getAllCategories().subscribe({
      next: cats => this.categories = Array.isArray(cats) ? cats : [],
      error: err => console.error(err)
    });

    // Load warehouses with backend format fallback
    this.warehouseService.getWarehouse().subscribe({
      next: (whs: Warehouse[] | any) => {
        if (Array.isArray(whs)) {
          this.warehouses = whs;
        } else if (whs && 'content' in whs && Array.isArray(whs.content)) {
          this.warehouses = whs.content;
        } else {
          this.warehouses = [];
          console.error('Unexpected warehouse format:', whs);
        }
      },
      error: (err) => console.error('Error loading warehouses:', err)
    });

    // Load suppliers
    this.supplierService.getAllSuppliers().subscribe({
      next: sups => this.suppliers = Array.isArray(sups) ? sups : [],
      error: err => console.error(err)
    });
  }

  /** Navigate back to admin home */
home() {
  this.setSection('dashboard');
}

}
