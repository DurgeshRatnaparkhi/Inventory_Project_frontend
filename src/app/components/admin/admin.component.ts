import { Component } from '@angular/core';

@Component({
  selector: 'app-admin',
  standalone: false,
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent  {}
//   users: UserData[] = [];
//   selectedUser: UserData | null = null;

//   constructor(
//     private authService: AuthService,
//     private router: Router
//   ) {}

//   ngOnInit() {
//     // Check if user is admin
//     if (!this.authService.isAdmin()) {
//       alert('Access denied. Admin privileges required.');
//       this.router.navigate(['/login']);
//       return;
//     }

//     this.loadUsers();
//   }

//   loadUsers() {
//     this.authService.getAllUsers().subscribe({
//       next: users => this.users = users,
//       error: error => {
//         console.error('Error loading users:', error);
//         this.users = [];
//       }
//     });
//   }

//   viewUser(user: UserData) {
//     this.selectedUser = user;
//   }

//   closeModal() {
//     this.selectedUser = null;
//   }

//   logout() {
//     this.authService.logout();
//     alert('You have been logged out successfully.');
//     this.router.navigate(['/login']);
//   }

//   async deleteUser(email: string) {
//     if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
//       const success = await this.authService.deleteUser(email);
//       if (success) {
//         this.loadUsers();
//         alert('User deleted successfully');
//       } else {
//         alert('Failed to delete user');
//       }
//     }
//   }

//   exportData() {
//     this.authService.exportUsersData().subscribe({
//       next: (blob) => {
//         const url = window.URL.createObjectURL(blob);
//         const a = document.createElement('a');
//         a.href = url;
//         a.download = 'users_data.json';
//         a.click();
//         window.URL.revokeObjectURL(url);
//         alert('User data exported successfully');
//       },
//       error: () => {
//         alert('Failed to export user data.');
//       }
//     });
//   }

//   clearAllData() {
//     if (confirm('Are you sure you want to clear all user data? This action cannot be undone.')) {
//       this.authService.clearAllData();
//       this.loadUsers();
//       alert('All user data cleared');
//     }
//   }
// }
