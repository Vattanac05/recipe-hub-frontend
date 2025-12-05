import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { Auth } from './core/services/auth';

// Redirect to dashboard if logged in, otherwise to login
function rootRedirectGuard() {
  const auth = inject(Auth);
  const router = inject(Router);
  
  if (auth.isLoggedIn()) {
    return router.parseUrl('/dashboard');
  } else {
    return router.parseUrl('/login-34676031');
  }
}

export const routes: Routes = [
  { 
    path: '', 
    canActivate: [rootRedirectGuard],
    children: []
  },
  { 
    path: 'login-34676031', 
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login)
  },
  { 
    path: 'signup-34676031', 
    loadComponent: () => import('./features/auth/register/register').then(m => m.Register)
  },
  { 
    path: 'dashboard', 
    loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard]
  },
  { 
    path: 'recipes', 
    loadComponent: () => import('./features/recipes/recipe-list').then(m => m.RecipeList),
    canActivate: [authGuard]
  },
  { 
    path: 'recipes/create', 
    loadComponent: () => import('./features/recipes/recipe-create').then(m => m.RecipeCreate),
    canActivate: [authGuard]
  },
  { 
    path: 'recipes/:id', 
    loadComponent: () => import('./features/recipes/recipe-detail').then(m => m.RecipeDetail),
    canActivate: [authGuard]
  },
  { 
    path: 'recipes/:id/edit', 
    loadComponent: () => import('./features/recipes/recipe-edit').then(m => m.RecipeEdit),
    canActivate: [authGuard]
  },
  { 
    path: 'inventory', 
    loadComponent: () => import('./features/inventory/inventory-list').then(m => m.InventoryList),
    canActivate: [authGuard]
  },
  { 
    path: 'inventory/add', 
    loadComponent: () => import('./features/inventory/inventory-create').then(m => m.InventoryCreate),
    canActivate: [authGuard]
  },
  { 
    path: 'inventory/:id/edit', 
    loadComponent: () => import('./features/inventory/inventory-edit').then(m => m.InventoryEdit),
    canActivate: [authGuard]
  },
  { 
    path: '404', 
    loadComponent: () => import('./shared/components/not-found/not-found').then(m => m.NotFound)
  },
  { path: '**', redirectTo: '404' }
];
