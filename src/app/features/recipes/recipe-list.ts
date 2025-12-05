import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RecipeService, Recipe } from '../../core/services/recipe.service';

@Component({
  selector: 'app-recipe-list',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mt-4 mb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="fw-bold">Recipe Management <span class="fs-5 fw-normal">({{ recipes.length }})</span></h2>
        <a routerLink="/recipes/create" class="btn btn-success btn-lg shadow-sm">Add New Recipe</a>
      </div>

      <div *ngIf="loading && recipes.length === 0" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">Loading recipes...</p>
      </div>
      <div *ngIf="error" class="alert alert-danger alert-dismissible fade show" role="alert">
        {{ error }}
        <button type="button" class="btn-close" (click)="error = ''" aria-label="Close"></button>
      </div>
      <div *ngIf="success" class="alert alert-success alert-dismissible fade show" role="alert">
        {{ success }}
        <button type="button" class="btn-close" (click)="success = ''" aria-label="Close"></button>
      </div>

      <div *ngIf="!loading && recipes.length === 0" class="text-center py-5">
        <h4>No Recipes Found</h4>
        <p class="text-muted">Create your first recipe to get started.</p>
        <a routerLink="/recipes/create" class="btn btn-success btn-lg">Create Recipe</a>
      </div>

      <div *ngIf="recipes.length > 0" class="table-responsive rounded shadow-lg bg-white fade-in">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-danger text-center">
            <tr>
              <th>Recipe Title</th>
              <th>Cuisine</th>
              <th>Difficulty</th>
              <th>Prep Time</th>
              <th>Servings</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let recipe of recipes">
              <td>
                <a [routerLink]="['/recipes', recipe.recipeId]" class="fw-semibold text-primary text-decoration-none">
                  {{ recipe.title }}
                </a>
              </td>
              <td>{{ recipe.cuisineType }}</td>
              <td class="text-center">
                <span class="badge px-3 py-2 fs-6" [ngClass]="{
                  'bg-success': recipe.difficulty === 'Easy',
                  'bg-warning': recipe.difficulty === 'Medium',
                  'bg-danger': recipe.difficulty === 'Hard'
                }">{{ recipe.difficulty }}</span>
              </td>
              <td class="text-center">{{ recipe.prepTime }} mins</td>
              <td class="text-center">{{ recipe.servings }}</td>
              <td class="text-center">{{ formatDate(recipe.createdDate) }}</td>
              <td class="text-center">
                <div class="d-flex justify-content-center gap-2 flex-wrap">
                  <a [routerLink]="['/recipes', recipe.recipeId]" class="btn btn-outline-primary btn-sm">
                    <i class="bi bi-eye"></i> View
                  </a>
                  <a [routerLink]="['/recipes', recipe.recipeId, 'edit']" class="btn btn-outline-warning btn-sm">
                    <i class="bi bi-pencil"></i> Edit
                  </a>
                  <button class="btn btn-outline-danger btn-sm" (click)="confirmDelete(recipe)">
                    <i class="bi bi-trash"></i> Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="text-muted small text-center mt-5 p-2 fade-in">
        <hr />
        <div>Recipe Management System — <span class="fw-semibold">Student ID: 123456</span></div>
        <div class="d-flex justify-content-center mt-2">
          <a routerLink="/dashboard" class="text-decoration-none mx-2">Dashboard</a>
          <a routerLink="/recipes" class="text-decoration-none mx-2">Recipes</a>
          <a routerLink="/inventory" class="text-decoration-none mx-2">Inventory</a>
        </div>
        <div class="mt-2">Monash University | FIT2095 Assignment 3</div>
      </footer>
    </div>
  `,
  styles: [`
    .fade-in { animation: fadeIn 0.5s; }
    .table th { font-weight: bold; }
    .btn-sm { font-size: 0.95rem; }
    .table { border-radius: 0.25rem !important; }
  `]
})
export class RecipeList implements OnInit {
  recipes: Recipe[] = [];
  loading = true;
  error = '';
  success = '';

  constructor(private recipeService: RecipeService) {}

  ngOnInit() {
    this.loadRecipes();
  }

  loadRecipes() {
    this.loading = true;
    this.error = '';
    
    this.recipeService.listRecipes().subscribe({
      next: (response) => {
        if (response.success && response.recipes) {
          this.recipes = response.recipes;
        } else {
          this.error = response.message || 'Failed to load recipes';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load recipes';
        this.loading = false;
        console.error('Recipe list error:', err);
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  confirmDelete(recipe: Recipe) {
    if (confirm(`Delete "${recipe.title}"?`)) {
      this.deleteRecipe(recipe.recipeId, recipe.title);
    }
  }

  deleteRecipe(recipeId: string, title: string) {
    this.recipeService.deleteRecipe(recipeId).subscribe({
      next: (response) => {
        if (response.success) {
          this.success = `Recipe "${title}" deleted successfully!`;
          // Remove recipe from list
          this.recipes = this.recipes.filter(r => r.recipeId !== recipeId);
          setTimeout(() => this.success = '', 3000);
        } else {
          this.error = response.message || 'Failed to delete recipe';
        }
      },
      error: (err) => {
        this.error = 'Failed to delete recipe';
        console.error('Delete recipe error:', err);
      }
    });
  }
}
