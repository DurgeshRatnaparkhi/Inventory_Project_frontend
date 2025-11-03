import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AboutComponent } from './components/about/about.component';
import { CartComponent } from './components/cart/cart.component';
import { CategoriesComponent } from './components/categories/categories.component';
import { HomeComponent } from './components/home/home.component';
// Components
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { SupplierHistoryComponent } from './components/supplier-history/supplier-history.component';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';


// Guards
import { AdminCategoryComponent } from './components/admin-category.component/admin-category.component';
import { AdminManageUsersComponent } from './components/admin-manage-users/admin-manage-users.component';
import { AdminProductComponent } from './components/admin-product.component/admin-product.component';
import { CustomerListComponent } from './components/customer/customer-list/customer-list.component';
import { CustomerComponent } from './components/customer/customer.component';
import { ForgetComponent } from './components/forget/forget.component';
import { ManagerComponent } from './components/manager/manager.component';
import { ProductHistoryComponent } from './components/product-history/product-history.component';
import { ResetPasswordComponent } from './components/reset-password.component/reset-password.component';
import { ShopComponent } from './components/shop/shop.component';
import { StockComponent } from './components/stock/stock.component';
import { SupplierFormComponent } from './components/supplier-form/supplier-form.component';
import { SupplierlistComponent } from './components/supplierlist/supplierlist.component';
import { VerifyComponent } from './components/verify.component/verify.component';
import { CreateWarehouseComponent } from './components/warehouse/create-warehouse/create-warehouse.component';
import { GetWarehouseComponent } from './components/warehouse/get-warehouse/get-warehouse.component';
import { UpdateWarehouseComponent } from './components/warehouse/update-warehouse/update-warehouse.component';
import { AuthGuard } from './guards/auth.guard';

import { AuditLogComponent } from './components/audit-log/audit-log.component';
import { OrderDetailsComponent } from './components/customer/order-details/order-details.component';
import { OrderFormComponent } from './components/customer/order-form/order-form.component';
import { UpdateOrderFormComponent } from './components/customer/update-order-form/update-order-form.component';
import { InvoiceViewComponent } from './components/invoice/invoice-view/invoice-view.component';
import { PurchaseInvoiceFormComponent } from './components/purchase-invoice-form/purchase-invoice-form.component';
import { PurchaseInvoiceListComponent } from './components/purchase-invoice-list/purchase-invoice-list.component';
import { StockHistoryComponent } from './components/stock-history/stock-history.component';
import { WarehouseHistoryComponent } from './components/warehouse-history/warehouse-history.component';
import { InvoiceListComponent } from './modules/invoice/components/invoice-list/invoice-list.component';
import { PaymentHistoryComponent } from './components/payment-history/payment-history.component';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forget', component: ForgetComponent },
  { path: 'admin/users', component: AdminManageUsersComponent },
  {path: 'home', component: HomeComponent },
  {path: 'about', component: AboutComponent },
  {path: 'cart', component: CartComponent },
  { path: 'invoices', component: InvoiceListComponent },
{ path: 'invoices/:id', component: InvoiceViewComponent },

  {path: 'categories', component: CategoriesComponent },
  {path: 'shop', component: ShopComponent },
{path: 'suppliers', component:SupplierlistComponent},
{path: 'supplier-form', component:SupplierFormComponent},
 { path: 'suppliers/edit/:id', component: SupplierFormComponent },
  { path: 'audit-logs', component: AuditLogComponent },

   { path: 'verify', component: VerifyComponent },

   { path: 'reset-password', component: ResetPasswordComponent },
    { path: 'stock/:id', component: StockComponent },
    { path: 'suppliers/history', component: SupplierHistoryComponent },
       { path: 'manager', component: ManagerComponent },
       { path: 'product-history', component: ProductHistoryComponent },

         { path: 'customer', component: CustomerComponent },
         {path: 'customers-list', component: CustomerListComponent },
          {path: 'order-form', component: OrderFormComponent },
          {path: 'update-order-form', component: UpdateOrderFormComponent },
           
               { path: 'order-details', component: OrderDetailsComponent },
               { path: 'audit-log', component: AuditLogComponent },
               {path: 'payment-history', component: PaymentHistoryComponent },
  // Admin dashboard
  {
    path: 'dashboard/admin',
    component: AdminDashboardComponent,
    canActivate: [AuthGuard],
    data: { expectedRole: 'ADMIN' }
  },

  // Admin category management
  {
    path: 'admin/categories',
    component: AdminCategoryComponent,
    canActivate: [AuthGuard],
    data: { expectedRole: 'ADMIN' }
  },

  // Admin product management
  {
    path: 'admin/products',
    component: AdminProductComponent,
    canActivate: [AuthGuard],
    data: { expectedRole: 'ADMIN' }
  },

  // User dashboard
  {
    path: 'dashboard/user',
    component: UserDashboardComponent,
    canActivate: [AuthGuard],
    data: { expectedRole: 'CUSTOMER' }
  },
  {
    path: 'manager',
    component: ManagerComponent,
    canActivate: [AuthGuard],
    data: { expectedRole: 'MANAGER' }
  },
   {
    path: 'customers-list',
    component: CustomerListComponent,
    canActivate: [AuthGuard],
    data: { expectedRole: 'MANAGER' }
  },
  { path: 'manager/products', component: AdminProductComponent, canActivate: [AuthGuard], data: { roles: ['MANAGER'] } },



{ path: 'purchase-invoice/create', component: PurchaseInvoiceFormComponent },
  { path: 'purchase-invoice/list', component: PurchaseInvoiceListComponent },
  { path: '', redirectTo: 'purchase-invoice/list', pathMatch: 'full' },



  // Warehouse routes
  {path: 'get-warehouse', component: GetWarehouseComponent},
  {path: 'create-warehouse', component: CreateWarehouseComponent},
  {path: 'update-warehouse/:id', component: UpdateWarehouseComponent},
  { path: 'warehouse-history', component: WarehouseHistoryComponent },
  { path: 'stock-history', component: StockHistoryComponent },

  // Wildcard route
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
