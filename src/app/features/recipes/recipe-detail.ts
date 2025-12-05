import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RecipeService, Recipe } from '../../core/services/recipe.service';
import { RecipeHealthAnalysis } from './recipe-health-analysis';
import { RecipeTranslation } from './recipe-translation';
import { RecipeTTS } from './recipe-tts';

@Component({
  selector: 'app-recipe-detail',
  imports: [CommonModule, RouterLink, FormsModule, RecipeHealthAnalysis, RecipeTranslation, RecipeTTS],
  template: `
    <div class="container mt-4 mb-5">
      <div *ngIf="loading && !recipe" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">Loading recipe...</p>
      </div>
      <div *ngIf="error" class="alert alert-danger" role="alert">
        {{ error }}
        <a routerLink="/recipes" class="btn btn-sm btn-primary ms-2">Back to Recipes</a>
      </div>

      <ng-container *ngIf="recipe && !loading">
        <div class="card shadow-lg mb-4">
          <div class="card-header bg-primary text-white">
            <div class="row align-items-center">
              <div class="col-12 col-md-9">
                <h2 class="mb-0">{{ recipe.title }}</h2>
                <div class="d-flex flex-wrap gap-2 mt-1">
                  <span class="badge bg-secondary">{{ recipe.cuisineType }}</span>
                  <span class="badge bg-info text-dark">{{ recipe.mealType }}</span>
                  <span class="badge px-3" [ngClass]="{
                    'bg-success': recipe.difficulty === 'Easy',
                    'bg-warning': recipe.difficulty === 'Medium',
                    'bg-danger': recipe.difficulty === 'Hard'}">{{ recipe.difficulty }}</span>
                  <span class="badge bg-light text-dark border fw-bold">Created: {{ formatDate(recipe.createdDate) }}</span>
                </div>
              </div>
              <div class="col-12 col-md-3 text-md-end mt-3 mt-md-0">
                <a [routerLink]="['/recipes', recipe.recipeId, 'edit']" class="btn btn-warning me-1 mb-1">
                  <i class="bi bi-pencil"></i> Edit
                </a>
                <button class="btn btn-danger mb-1" (click)="confirmDelete()">
                  <i class="bi bi-trash"></i> Delete
                </button>
                <a routerLink="/recipes" class="btn btn-outline-secondary mb-1 text-white">Back to Recipes</a>
              </div>
            </div>
          </div>
          <div class="card-body">
            <div class="row text-center mb-4">
              <div class="col-6 col-md-3">
                <div class="card bg-info bg-opacity-25 mb-2 py-3">
                  <div class="display-5 fw-bold text-primary">{{ recipe.prepTime }}</div>
                  <div class="small text-muted">Prep Time (mins)</div>
                </div>
              </div>
              <div class="col-6 col-md-3">
                <div class="card bg-success bg-opacity-25 mb-2 py-3">
                  <div class="display-5 fw-bold text-success">{{ recipe.servings }}</div>
                  <div class="small text-muted">Servings</div>
                </div>
              </div>
            </div>
            <div class="row">
              <div class="col-lg-4 mb-4">
                <div class="card h-100 shadow-sm">
                  <div class="card-header bg-success text-white">
                    <h5 class="mb-0">Ingredients</h5>
                  </div>
                  <div class="card-body">
                    <ul class="list-group list-group-flush">
                      <li class="list-group-item" *ngFor="let ingredient of recipe.ingredients">
                        <span>{{ ingredient }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <div class="col-lg-8 mb-4">
                <div class="card h-100 shadow-sm">
                  <div class="card-header bg-primary text-white">
                    <h5 class="mb-0">Instructions</h5>
                  </div>
                  <div class="card-body">
                    <ol class="list-group list-group-numbered">
                      <li class="list-group-item d-flex" *ngFor="let instruction of recipe.instructions">
                        <div class="ms-2 me-auto">{{ instruction }}</div>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- HD & actions section -->
        <div class="row g-4 mb-1">
          <div class="col-12 col-lg-6">
            <div class="card border-primary h-100 shadow-sm">
              <div class="card-header bg-primary text-white">
                <h5 class="mb-0">HD Task 1: AI Analysis</h5>
              </div>
              <div class="card-body">
                <button class="btn btn-success mb-2" (click)="openHealthAnalysis()">
                  <i class="bi bi-heart-pulse"></i> Analyze Health
                </button>
                <p class="mt-2 text-muted small mb-0">Get AI-powered nutritional analysis and suggestions</p>
              </div>
            </div>
          </div>
          <div class="col-12 col-lg-6">
            <app-recipe-translation [recipeId]="recipeId"></app-recipe-translation>
          </div>
        </div>
        <div class="row g-4 mb-4">
          <div class="col-12">
            <app-recipe-tts [recipeId]="recipeId"></app-recipe-tts>
          </div>
        </div>
        <app-recipe-health-analysis #healthAnalysisModal [recipeId]="recipeId"></app-recipe-health-analysis>
      </ng-container>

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
    .shadow-lg { box-shadow: 0 0.7rem 1.5rem rgba(0,0,0,0.11)!important; }
    .fw-semibold { font-weight: 600 !important; }
    .display-5 { font-size: 2.4rem; }
    .badge { font-size: 1rem; }
    .card-header h2 { margin: 0; }
  `]
})
export class RecipeDetail implements OnInit {
  @ViewChild('healthAnalysisModal', { static: false }) healthAnalysisModal?: RecipeHealthAnalysis;

  recipe: Recipe | null = null;
  loading = true;
  error = '';
  recipeId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService
  ) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.recipeId = params['id'];
      if (this.recipeId) {
        this.loadRecipe();
      }
    });
  }

  loadRecipe() {
    this.loading = true;
    this.error = '';

    this.recipeService.getRecipe(this.recipeId).subscribe({
      next: (response) => {
        if (response.success && response.recipe) {
          this.recipe = response.recipe;
        } else {
          this.error = response.message || 'Recipe not found';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load recipe';
        this.loading = false;
        console.error('Recipe detail error:', err);
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  confirmDelete() {
    if (this.recipe && confirm(`Delete "${this.recipe.title}"?`)) {
      this.deleteRecipe();
    }
  }

  deleteRecipe() {
    this.recipeService.deleteRecipe(this.recipeId).subscribe({
      next: (response) => {
        if (response.success) {
          alert('Recipe deleted successfully!');
          this.router.navigateByUrl('/recipes');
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

  openHealthAnalysis() {
    // Use setTimeout to ensure ViewChild is initialized
    setTimeout(() => {
      if (this.healthAnalysisModal) {
        this.healthAnalysisModal.openModal();
      }
    }, 0);
  }
}
