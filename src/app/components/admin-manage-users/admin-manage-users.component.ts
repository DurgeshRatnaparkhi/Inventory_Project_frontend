import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { AuthService } from '../../services/auth.service';
import { UserData, UserService } from '../../services/user.service';
import { WarehouseService } from '../../services/warehouse.service';

@Component({
  standalone: false,
  selector: 'app-admin-manage-users',
  templateUrl: './admin-manage-users.component.html',
  styleUrls: ['./admin-manage-users.component.css']
})
export class AdminManageUsersComponent implements OnInit {
  // List of all users
  users: UserData[] = [];

  // Filtered users based on search
  filteredUsers: UserData[] = [];

  // List of warehouses for assigning managers
  warehouses: { id: number; name: string }[] = [];

  // Search term for filtering users
  searchTerm: string = '';
  
  // Selected user for add/edit form
  selectedUser: UserData = {
    id: 0,
    email: '',
    name: '',
    password: '',
    role: 'MANAGER',
    warehouseId: 0
  };

  // Pagination variables
  paginatedUsers: UserData[] = [];
  page = 0;          // Current page index (0-based)
  pageSize = 10;     // Number of rows per page
  totalPages = 0;    // Total number of pages

  // Jump-to-page variable
  jumpPage: number | null = null;

  // UI state flags
  showForm = false;
  isEdit = false;

  // Message display variables
  showMessage = false;
  message = '';

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private warehouseService: WarehouseService
  ) {}

  /** Lifecycle hook — load users and warehouses on initialization */
  ngOnInit(): void {
    this.loadUsers();
    this.loadWarehouses();
  }

  /** Load all users from backend */
  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        // Sort users in descending order of ID (latest first)
        this.users = data.sort((a, b) => (b.id || 0) - (a.id || 0));
        this.filteredUsers = [...this.users];

        // Show message if no users exist
        this.showMessage = data.length === 0;
        if (this.showMessage) this.message = 'No users available.';

        // Setup pagination
        this.totalPages = Math.ceil(this.filteredUsers.length / this.pageSize);
        this.updatePaginatedData();
      },
      error: (err) => {
        this.showMessage = true;
        this.message = 'Error loading users.';
        console.error(err);
      }
    });
  }

  /** Load list of warehouses for assigning managers */
  loadWarehouses() {
    this.warehouseService.getWarehouse().subscribe({
      next: (data: any) => {
        // Handle both array and paginated API responses
        const warehouseArray = Array.isArray(data) ? data : data.content || [];

        // Extract id and name only
        this.warehouses = warehouseArray
          .filter((w: any) => w.id !== undefined)
          .map((w: any) => ({ id: w.id!, name: w.name }));
      },
      error: (err) => console.error('Error loading warehouses:', err)
    });
  }

  /** Open form to add a new user */
  openAddForm() {
    this.selectedUser = {
      id: 0,
      email: '',
      name: '',
      password: '',
      role: 'MANAGER',
      warehouseId: 0
    };
    this.showForm = true;
    this.isEdit = false;
  }

  /** Open form to edit an existing user */
  editUser(user: UserData) {
    // Clone selected user data
    this.selectedUser = { ...user, warehouseId: user.warehouseId || 0 };
    this.showForm = true;
    this.isEdit = true;
  }

  /** Save user (Add or Update) */
  saveUser() {
    if (this.isEdit) {
      // For update — exclude password field
      const { password, ...userWithoutPassword } = this.selectedUser;

      const updatedUser = { ...userWithoutPassword };

      // Ensure warehouseId is set for manager role
      if (updatedUser.role === 'MANAGER') {
        updatedUser.warehouseId = this.selectedUser.warehouseId!;
      }

      // API call to update user
      this.authService.updateUser(updatedUser).subscribe({
        next: () => {
          Swal.fire('✅ Success', 'User updated successfully!', 'success');
          this.loadUsers();    // Reload user list
          this.showUserList(); // Close the form
        },
        error: (err) =>
          Swal.fire('❌ Error', `Failed to update user: ${err.error || err.message}`, 'error')
      });
    } else {
      // For adding new user
      if (this.selectedUser.role === 'MANAGER') {
        // Validate that warehouse is selected
        if (!this.selectedUser.warehouseId) {
          Swal.fire('Error', 'Please select a warehouse for Manager', 'error');
          return;
        }

        // Create payload with warehouseId
        const managerPayload: UserData & { warehouseId: number } = {
          ...this.selectedUser,
          role: 'MANAGER',
          warehouseId: this.selectedUser.warehouseId
        };

        // API call to register manager
        this.userService.registerManager(managerPayload).subscribe({
          next: () => {
            Swal.fire('✅ Success', 'Manager added successfully!', 'success');
            this.showUserList();
          },
          error: (err) =>
            Swal.fire('❌ Error', `Failed to add manager: ${err.error || err.message}`, 'error')
        });
      } else {
        // Register normal user
        this.userService.registerUser(this.selectedUser).subscribe({
          next: () => {
            Swal.fire('✅ Success', 'User added successfully!', 'success');
            this.showUserList();
          },
          error: (err) =>
            Swal.fire('❌ Error', `Failed to add user: ${err.error || err.message}`, 'error')
        });
      }
    }
  }

  /** Delete user by ID */
  deleteUser(userId: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will delete the user!',
      icon: 'warning',
      showCancelButton: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.deleteUser(userId).subscribe({
          next: () => {
            Swal.fire('Deleted!', 'User deleted successfully!', 'success');
            this.loadUsers(); // Refresh list
          },
          error: (err) => {
            console.error('Delete error:', err);
            Swal.fire('Error!', 'Delete failed', 'error');
          }
        });
      }
    });
  }

  /** Show user list and hide form */
  showUserList() {
    this.showForm = false;
    this.isEdit = false;
  }

  /** Filter users by name, email, or role */
  filterUsers() {
    if (!this.searchTerm.trim()) {
      // No filter applied — show all users
      this.filteredUsers = [...this.users];
    } else {
      const q = this.searchTerm.toLowerCase();
      this.filteredUsers = this.users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
      );
    }

    // Sort filtered list descending by ID
    this.filteredUsers.sort((a, b) => (b.id || 0) - (a.id || 0));

    // Update pagination
    this.totalPages = Math.ceil(this.filteredUsers.length / this.pageSize);
    if (this.page > this.totalPages - 1) {
      this.page = 0;
    }
    this.updatePaginatedData();
  }

  /** Update paginated data based on current page */
  private updatePaginatedData(): void {
    const start = this.page * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedUsers = this.filteredUsers.slice(start, end);
  }

  /** Go to previous page */
  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.updatePaginatedData();
    }
  }

  /** Go to next page */
  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.updatePaginatedData();
    }
  }

  /** Jump to a specific page (via number buttons) */
  goToPage(pageNum: number) {
    this.page = pageNum;
    this.updatePaginatedData();
  }

  /** Jump to page by input field */
  jumpToPage() {
    if (this.jumpPage && this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
      this.page = this.jumpPage - 1; // Adjust to 0-based index
      this.updatePaginatedData();
      this.jumpPage = null; // Reset input
    } else {
      Swal.fire('Invalid Page', `Enter a number between 1 and ${this.totalPages}`, 'warning');
    }
  }
}
