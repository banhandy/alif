import { Routes } from '@angular/router';
import { authGuard } from './core/services/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'browse',
    loadComponent: () => import('./pages/browse/browse.page').then((m) => m.BrowsePage),
  },
  {
    path: 'categories',
    loadComponent: () =>
      import('./pages/categories/categories.page').then((m) => m.CategoriesPage),
  },
  {
    path: 'categories/:slug',
    loadComponent: () => import('./pages/category/category.page').then((m) => m.CategoryPage),
  },
  {
    path: 'search/:productId',
    loadComponent: () =>
      import('./pages/category-search/category-search.page').then((m) => m.CategorySearchPage),
  },
  {
    path: 'product/:id',
    loadComponent: () => import('./pages/product/product.page').then((m) => m.ProductPage),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'signup',
    loadComponent: () => import('./pages/signup/signup.page').then((m) => m.SignupPage),
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/checkout/checkout.page').then((m) => m.CheckoutPage),
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/orders/orders-tabs.page').then((m) => m.OrdersTabsPage),
    children: [
      {
        path: 'keep',
        data: { mode: 'keep' },
        loadComponent: () =>
          import('./pages/orders/order-list.page').then((m) => m.OrderListPage),
      },
      {
        path: 'unpaid',
        data: { mode: 'unpaid' },
        loadComponent: () =>
          import('./pages/orders/order-list.page').then((m) => m.OrderListPage),
      },
      {
        path: 'completed',
        data: { mode: 'completed' },
        loadComponent: () =>
          import('./pages/orders/order-list.page').then((m) => m.OrderListPage),
      },
      {
        path: '',
        redirectTo: 'keep',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: 'inbox',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/inbox/inbox.page').then((m) => m.InboxPage),
  },
  {
    path: 'inbox/:postId',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/post/post.page').then((m) => m.PostPage),
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
