import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { HomeComponent } from './components/home/home.component';
import { AboutComponent } from './components/about/about.component';
import { CartComponent } from './components/cart/cart.component';
import { CategoriesComponent } from './components/categories/categories.component';
import { WishlistComponent } from './components/wishlist/wishlist.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';
import { AdminCategoryComponent } from './components/admin-category.component/admin-category.component';
import { AdminProductComponent } from './components/admin-product.component/admin-product.component';
import { UserComponent } from './user/user.component';
import { ForgetComponent } from './components/forget/forget.component';
import { ResetPasswordComponent } from './components/reset-password.component/reset-password.component';
import { VerifyComponent } from './components/verify.component/verify.component';
import { AdminManageUsersComponent } from './components/admin-manage-users/admin-manage-users.component';
import { CreateWarehouseComponent } from './components/warehouse/create-warehouse/create-warehouse.component';
import { UpdateWarehouseComponent } from './components/warehouse/update-warehouse/update-warehouse.component';
import { GetWarehouseComponent } from './components/warehouse/get-warehouse/get-warehouse.component';
import { SupplierFormComponent } from './components/supplier-form/supplier-form.component';
import { StockComponent } from './components/stock/stock.component';
import { SupplierlistComponent } from './components/supplierlist/supplierlist.component';
import { SupplierHistoryComponent } from './components/supplier-history/supplier-history.component';
import { ManagerComponent } from './components/manager/manager.component';
import { ProductHistoryComponent } from './components/product-history/product-history.component';
import { CustomerComponent } from './components/customer/customer.component';
import { CustomerListComponent } from './components/customer/customer-list/customer-list.component';
import { OrderDetailsComponent } from './components/customer/order-details/order-details.component';
import { AuditLogComponent } from './components/audit-log/audit-log.component';
import { OrderFormComponent } from './components/customer/order-form/order-form.component';
import { UpdateOrderFormComponent } from './components/customer/update-order-form/update-order-form.component';
import { InvoiceViewComponent } from './components/invoice/invoice-view/invoice-view.component';
import { InvoiceListComponent } from './modules/invoice/components/invoice-list/invoice-list.component';
import { PurchaseInvoiceFormComponent } from './components/purchase-invoice-form/purchase-invoice-form.component';
import { PurchaseInvoiceListComponent } from './components/purchase-invoice-list/purchase-invoice-list.component';
import { PaymentHistoryComponent } from './components/payment-history/payment-history.component';

import { AuthGuard } from './guards/auth.guard';
import { AuthInterceptor } from './services/auth.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    LoginComponent,
    RegisterComponent,
    HomeComponent,
    AboutComponent,
    CartComponent,
    CategoriesComponent,
    WishlistComponent,
    AdminDashboardComponent,
    UserDashboardComponent,
    AdminCategoryComponent,
    AdminProductComponent,
    UserComponent,
    ForgetComponent,
    ResetPasswordComponent,
    VerifyComponent,
    AdminManageUsersComponent,
    StockComponent,
    CreateWarehouseComponent,
    UpdateWarehouseComponent,
    GetWarehouseComponent,
    SupplierFormComponent,
    SupplierHistoryComponent,
    ManagerComponent,
    ProductHistoryComponent,
    CustomerComponent,
    CustomerListComponent,
    OrderDetailsComponent,
    AuditLogComponent,
    OrderFormComponent,
    UpdateOrderFormComponent,
    InvoiceViewComponent,
    InvoiceListComponent,
    PurchaseInvoiceFormComponent,
    PurchaseInvoiceListComponent,
    
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule,
    RouterModule,
    CommonModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    AuthGuard
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
