import { Component, OnInit } from '@angular/core';
import { AdminCategoryService, CategoryDto } from '../../services/admin-category.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-category',
  standalone: false,
  templateUrl: './admin-category.component.html',
  styleUrls: ['./admin-category.component.css']
})
export class AdminCategoryComponent implements OnInit {
  // List of all categories fetched from the backend
  categories: CategoryDto[] = [];

  // Object used for creating a new category
  newCategory: CategoryDto = { name: '' };

  // Flags to control component UI states
  editMode = false;       // Determines if the component is in edit mode
  showAddForm = false;    // Determines if the "Add Category" form should be shown

  // Holds the category currently being edited
  categoryToEdit: CategoryDto | null = null;

  // Inject the AdminCategoryService to perform CRUD operations
  constructor(private categoryService: AdminCategoryService) {}

  /** Lifecycle hook that runs once when the component initializes */
  ngOnInit(): void {
    this.loadCategories(); // Load all categories when the component starts
  }

  /** Fetch all categories from the backend */
  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => (this.categories = data), // Assign data to categories array
      error: (err) => console.error('Error loading categories:', err) // Log any errors
    });
  }

  /** Display the category list (hide forms) */
  showCategoryList(): void {
    this.showAddForm = false; // Hide add form
    this.editMode = false;    // Exit edit mode
  }

  /** Display the form to add a new category */
  showAddCategoryForm(): void {
    this.showAddForm = true;     // Show add form
    this.editMode = false;       // Ensure not in edit mode
    this.newCategory = { name: '' }; // Reset new category input
  }

  /** Add a new category to the system */
  addCategory(): void {
    // Validate that category name is not empty
    if (!this.newCategory.name.trim()) {
      Swal.fire('Error!', 'Category name is required', 'error');
      return;
    }

    // Send add request to backend
    this.categoryService.addCategory(this.newCategory).subscribe({
      next: () => {
        Swal.fire('Success!', 'Category added successfully', 'success');
        this.newCategory = { name: '' }; // Reset input
        this.showCategoryList();         // Go back to category list
        this.loadCategories();           // Reload categories
      },
      error: (err) => console.error('Error adding category:', err)
    });
  }

  /** Begin editing a selected category */
  startEdit(category: CategoryDto): void {
    this.editMode = true;          // Enable edit mode
    this.showAddForm = false;      // Hide add form
    this.categoryToEdit = { ...category }; // Create a copy of the selected category for editing
  }

  /** Save updated category data */
  updateCategory(): void {
    // Ensure there is a category to edit
    if (!this.categoryToEdit?.id) return;

    // Send update request to backend
    this.categoryService.updateCategory(this.categoryToEdit.id, this.categoryToEdit).subscribe({
      next: () => {
        Swal.fire('Success!', 'Category updated successfully', 'success');
        this.cancelEdit();     // Exit edit mode
        this.loadCategories(); // Reload category list
      },
      error: (err) => console.error('Error updating category:', err)
    });
  }

  /** Cancel editing mode and reset the state */
  cancelEdit(): void {
    this.editMode = false;       // Disable edit mode
    this.categoryToEdit = null;  // Clear the category being edited
  }

  /** Delete a category by ID after confirmation */
  deleteCategory(id?: number): void {
    if (!id) return; // Guard clause if ID is missing

    // Show confirmation dialog before deletion
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will delete the category!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      // If user confirms deletion
      if (result.isConfirmed) {
        // Send delete request to backend
        this.categoryService.deleteCategory(id).subscribe({
          next: () => {
            Swal.fire('Deleted!', 'Category deleted successfully', 'success');
            this.loadCategories(); // Refresh the list
          },
          error: (err) => console.error('Error deleting category:', err)
        });
      }
    });
  }
}
