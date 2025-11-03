import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-categories',
  standalone: false, // Indicates this component is part of a module, not standalone
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent implements OnInit {

  /** Array of categories with name, icon, description, and product count */
  categories = [
    {
      name: 'Electronics',
      icon: '📱',
      description: 'Phones, laptops, accessories',
      count: 45
    },
    {
      name: 'Clothing',
      icon: '👕',
      description: 'Shirts, pants, shoes',
      count: 128
    },
    {
      name: 'Books',
      icon: '📚',
      description: 'Fiction, non-fiction, textbooks',
      count: 67
    },
    {
      name: 'Home & Garden',
      icon: '🏠',
      description: 'Furniture, decor, tools',
      count: 89
    },
    {
      name: 'Gaming',
      icon: '🎮',
      description: 'Consoles, games, accessories',
      count: 34
    }
  ];

  /** Default constructor */
  constructor() {}

  /** Angular lifecycle hook: called once the component is initialized */
  ngOnInit(): void {}

  /**
   * Open a modal to add a new category
   * Currently shows a simple SweetAlert info message
   */
  openAddCategoryModal(): void {
    Swal.fire('Info', 'Add Category clicked!', 'info');
  }
}
