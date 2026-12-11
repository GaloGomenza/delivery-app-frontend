import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { StoreList } from './pages/store-list/store-list';
import { StoreDetail } from './pages/store-detail/store-detail';
import { StoreForm } from './pages/store-form/store-form';
import { Register } from './pages/register/register';
import { Login } from './pages/login/login';
import { authGuardFnLogin } from './auth/guards/auth.guard.fn.login';
import { authGuardFn } from './auth/guards/auth.guard.fn';
import { Landing } from './pages/landing/landing';
import { MyProfile } from './pages/my-profile/my-profile';
import { OrderStatusPage } from './pages/order-status/order-status';
import { ProductList } from './pages/product/product-list/product-list';
import { ProductForm } from './pages/product/product-form/product-form';
import { ConsumerProductList } from './pages/product/consumer-product-list/consumer-product-list';
import { OrderUnassignedList } from './pages/order-unassigned-list/order-unassigned-list';
import { OrderStatusUpdate } from './pages/order-status-update/order-status-update';
import { OrderList } from './pages/order-list/order-list';
import { OrderStoreList } from './pages/order-store-list/order-store-list';
import { Cart } from './pages/cart/cart';
import { cartLeaveGuard } from './guards/cart-leave-guard';
import { roleMerchantGuardFn } from './guards/role-merchant.guard.fn';
import { DeliveryAddress } from './pages/delivery-address/delivery-address';
import { VerifyEmail } from './pages/verify-email/verify-email';
import { ForgotPassword } from './pages/forgot-password/forgot-password';
import { ResetPassword } from './pages/reset-password/reset-password';
import { AdminUserList } from './pages/admin/admin-user-list/admin-user-list';
import { AdminStoreList } from './pages/admin/admin-store-list/admin-store-list';
import { AdminProductList } from './pages/admin/admin-product-list/admin-product-list';
import { roleAdministratorGuardFn } from './auth/guards/role-administrator.guard.fn';
import { AdminComplaints } from './pages/admin/admin-complaints/admin-complaints';
import { AdminApprovalList } from './pages/admin/admin-approval-list/admin-approval-list';

export const routes: Routes = [
    {
        path: '',
        component: Landing,
        title: 'Inicio'
    },
    {
        path: 'home',
        component: Home,
        title: 'Inicio',
        canActivate: [authGuardFn]
    },
    {
        path: 'register',
        component: Register,
        title: 'Registración',
        canActivate: [authGuardFnLogin]
    },
    {
        path: 'login',
        component: Login,
        title: 'Iniciar Sesion',
        canActivate: [authGuardFnLogin]
    },
    {
        path: 'myProfile',
        component: MyProfile,
        title: 'Mi Perfil',
        canActivate: [authGuardFn]
    },
    {
        path: 'myAddresses',
        component: DeliveryAddress,
        title: 'Mis direcciones de envio',
        canActivate: [authGuardFn]
    },
    {
        path: 'orders/unassigned',
        component: OrderUnassignedList,
        title: 'Ver pedidos sin asignar',
        canActivate: [authGuardFn]
    },
    {
        path: 'orders/my-orders',
        component: OrderList,
        title: 'Ver mis pedidos',
        canActivate: [authGuardFn]
    },
    {
        path: 'orders/store/:storeId',
        component: OrderStoreList,
        title: 'Ver pedidos del comercio',
        canActivate: [authGuardFn]
    },
    {
        path: 'orders/:id/status',
        component: OrderStatusUpdate,
        title: 'Actualizando estado del pedido',
        canActivate: [authGuardFn]
    },
    {
        path: 'orders/:id',
        component: OrderStatusPage,
        title: 'Estado del pedido',
        canActivate: [authGuardFn]
    },
    {
        path: 'store/new',
        component: StoreForm,
        title: 'Nuevo comercio',
        canActivate: [authGuardFn, roleMerchantGuardFn]
    },
    {
        path: 'store/:id/edit',
        component: StoreForm,
        title: 'Editar comercio',
        canActivate: [authGuardFn, roleMerchantGuardFn]
    },
    {
        path: 'store/:id/detail',
        component: StoreDetail,
        title: 'Detalle del comercio',
        canDeactivate: [cartLeaveGuard]
    },
    {
        path: 'store/list',
        component: StoreList,
        canActivate: [authGuardFn]
    },
    {
        path: 'store/:id/products',
        component: ProductList,
        title: 'Mis Productos',
        canActivate: [authGuardFn]
    },
    {
        path: 'store/:storeId/products/new',
        component: ProductForm,
        title: 'Nuevo Producto',
        canActivate: [authGuardFn, roleMerchantGuardFn]
    },
    {
        path: 'store/:storeId/products/edit/:productId',
        component: ProductForm,
        title: 'Editar Producto',
        canActivate: [authGuardFn, roleMerchantGuardFn]
    },
    {
        path: 'consumer/products',
        component: ConsumerProductList,
        title: 'Productos disponibles',
        canActivate: [authGuardFn]
    },
    {
        path: 'cart',
        component: Cart,
        title: 'Mi carrito',
        canActivate: [authGuardFn],
        canDeactivate: [cartLeaveGuard]
    },
    {
        path: 'verify-email',
        component: VerifyEmail,
        title: 'Verificación de correo'
    },
    {
        path: 'forgot-password',
        component: ForgotPassword,
        title: 'Recuperar contraseña',
        canActivate: [authGuardFnLogin]
    },
    {
        path: 'reset-password',
        component: ResetPassword,
        title: 'Restablecer contraseña',
        canActivate: [authGuardFnLogin]
    },
    {
        path: 'admin/users',
        component: AdminUserList,
        title: 'Administrar usuarios',
        canActivate: [roleAdministratorGuardFn]
    },
    {
        path: 'admin/stores',
        component: AdminStoreList,
        title: 'Administrar comercios',
        canActivate: [roleAdministratorGuardFn]
    },
    {
        path: 'admin/products',
        component: AdminProductList,
        title: 'Administrar productos',
        canActivate: [roleAdministratorGuardFn]
    },
    {
        path: 'admin/approvals',
        component: AdminApprovalList,
        title: 'Solicitudes de aprobación',
        canActivate: [roleAdministratorGuardFn]
    },

    {
        path: 'admin/complaints',
        component: AdminComplaints,
        title: 'Administrar reclamos',
        canActivate: [roleAdministratorGuardFn]
    },

];
