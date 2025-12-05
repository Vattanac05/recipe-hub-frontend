import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecipeService } from '../../core/services/recipe.service';

@Component({
  selector: 'app-recipe-edit',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-md-8">
          <div class="card">
            <div class="card-header">
              <h3>Edit Recipe</h3>
            </div>
            <div class="card-body">
              <div *ngIf="loadingRecipe && !form.value.title" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3">Loading recipe...</p>
              </div>

              <div *ngIf="error" class="alert alert-danger alert-dismissible fade show" role="alert">
                {{ error }}
                <button type="button" class="btn-close" (click)="error = ''" aria-label="Close"></button>
              </div>
              <div *ngIf="success" class="alert alert-success alert-dismissible fade show" role="alert">
                {{ success }}
                <button type="button" class="btn-close" (click)="success = ''" aria-label="Close"></button>
              </div>

              <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate *ngIf="!loadingRecipe || form.value.title">
                <div class="mb-3">
                  <label for="title" class="form-label">Recipe Title *</label>
                  <input
                    type="text"
                    class="form-control"
                    id="title"
                    formControlName="title"
                    required
                  />
                </div>

                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label for="cuisineType" class="form-label">Cuisine Type *</label>
                    <input
                      type="text"
                      class="form-control"
                      id="cuisineType"
                      formControlName="cuisineType"
                      required
                    />
                  </div>
                  <div class="col-md-6 mb-3">
                    <label for="mealType" class="form-label">Meal Type *</label>
                    <select class="form-select" id="mealType" formControlName="mealType" required>
                      <option value="">Select meal type</option>
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Dinner">Dinner</option>
                      <option value="Snack">Snack</option>
                    </select>
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-4 mb-3">
                    <label for="difficulty" class="form-label">Difficulty *</label>
                    <select class="form-select" id="difficulty" formControlName="difficulty" required>
                      <option value="">Select difficulty</option>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                  <div class="col-md-4 mb-3">
                    <label for="prepTime" class="form-label">Prep Time (minutes) *</label>
                    <input
                      type="number"
                      class="form-control"
                      id="prepTime"
                      formControlName="prepTime"
                      min="1"
                      required
                    />
                  </div>
                  <div class="col-md-4 mb-3">
                    <label for="servings" class="form-label">Servings *</label>
                    <input
                      type="number"
                      class="form-control"
                      id="servings"
                      formControlName="servings"
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div class="mb-3">
                  <label for="ingredients" class="form-label">
                    Ingredients * (one per line)
                  </label>
                  <textarea
                    class="form-control"
                    id="ingredients"
                    formControlName="ingredients"
                    rows="4"
                    required
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label for="instructions" class="form-label">
                    Instructions * (one per line)
                  </label>
                  <textarea
                    class="form-control"
                    id="instructions"
                    formControlName="instructions"
                    rows="4"
                    required
                  ></textarea>
                </div>

                <div class="d-grid gap-2 d-md-flex justify-content-md-end">
                  <a [routerLink]="['/recipes', recipeId]" class="btn btn-secondary me-md-2">Cancel</a>
                  <button type="submit" class="btn btn-primary" [disabled]="form.invalid || loading">
                    {{ loading ? 'Updating...' : 'Update Recipe' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RecipeEdit implements OnInit {
  form: FormGroup;
  loading = false;
  loadingRecipe = true;
  error = '';
  success = '';
  recipeId = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService
  ) {
    this.form = this.fb.group({
      title: ['', [Validators.required]],
      cuisineType: ['', [Validators.required]],
      mealType: ['', [Validators.required]],
      difficulty: ['', [Validators.required]],
      prepTime: [null, [Validators.required, Validators.min(1)]],
      servings: [null, [Validators.required, Validators.min(1)]],
      ingredients: ['', [Validators.required]],
      instructions: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.recipeId = params['id'];
      if (this.recipeId) {
        this.loadRecipe();
      }
    });
  }

  loadRecipe() {
    this.loadingRecipe = true;
    this.error = '';

    this.recipeService.getRecipe(this.recipeId).subscribe({
      next: (response) => {
        if (response.success && response.recipe) {
          const recipe = response.recipe;
          this.form.patchValue({
            title: recipe.title,
            cuisineType: recipe.cuisineType,
            mealType: recipe.mealType,
            difficulty: recipe.difficulty,
            prepTime: recipe.prepTime,
            servings: recipe.servings,
            ingredients: recipe.ingredients.join('\n'),
            instructions: recipe.instructions.join('\n')
          });
        } else {
          this.error = response.message || 'Recipe not found';
        }
        this.loadingRecipe = false;
      },
      error: (err) => {
        this.error = 'Failed to load recipe';
        this.loadingRecipe = false;
        console.error('Load recipe error:', err);
      }
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.recipeService.updateRecipe(this.recipeId, this.form.value).subscribe({
      next: (response) => {
        if (response.success) {
          this.success = 'Recipe updated successfully!';
          setTimeout(() => {
            this.router.navigate(['/recipes', this.recipeId]);
          }, 2000);
        } else {
          this.error = response.message || 'Failed to update recipe';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to update recipe';
        this.loading = false;
        console.error('Update recipe error:', err);
      }
    });
  }
}
