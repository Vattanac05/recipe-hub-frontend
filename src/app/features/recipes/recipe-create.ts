import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RecipeService } from '../../core/services/recipe.service';

@Component({
  selector: 'app-recipe-create',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-md-8">
          <div class="card">
            <div class="card-header">
              <h3>Create New Recipe</h3>
            </div>
            <div class="card-body">
              <div *ngIf="error" class="alert alert-danger alert-dismissible fade show" role="alert">
                {{ error }}
                <button type="button" class="btn-close" (click)="error = ''" aria-label="Close"></button>
              </div>
              <div *ngIf="success" class="alert alert-success alert-dismissible fade show" role="alert">
                {{ success }}
                <button type="button" class="btn-close" (click)="success = ''" aria-label="Close"></button>
              </div>

              <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
                <div class="mb-3">
                  <label for="title" class="form-label">Recipe Title *</label>
                  <input
                    type="text"
                    class="form-control"
                    id="title"
                    formControlName="title"
                    required
                  />
                  <div *ngIf="form.get('title')?.invalid && form.get('title')?.touched" class="text-danger">
                    Title is required
                  </div>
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
                    placeholder="400g spaghetti&#10;4 large eggs&#10;100g cheese"
                  ></textarea>
                  <div class="form-text">Enter each ingredient on a new line</div>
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
                    placeholder="Boil water&#10;Cook pasta&#10;Mix ingredients"
                  ></textarea>
                  <div class="form-text">Enter each instruction on a new line</div>
                </div>

                <div class="d-grid gap-2 d-md-flex justify-content-md-end">
                  <a routerLink="/recipes" class="btn btn-secondary me-md-2">Cancel</a>
                  <button type="submit" class="btn btn-success" [disabled]="form.invalid || loading">
                    {{ loading ? 'Creating...' : 'Create Recipe' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-control, .form-select {
      border-radius: 0.25rem;
    }
    .form-control:focus, .form-select:focus {
      border-color: #80bdff;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
    }
  `]
})
export class RecipeCreate {
  form: FormGroup;
  loading = false;
  error = '';
  success = '';

  constructor(
    private fb: FormBuilder,
    private recipeService: RecipeService,
    private router: Router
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

  onSubmit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.recipeService.createRecipe(this.form.value).subscribe({
      next: (response) => {
        if (response.success) {
          this.success = 'Recipe created successfully!';
          this.form.reset();
          setTimeout(() => {
            if (response.recipe?.recipeId) {
              this.router.navigate(['/recipes', response.recipe.recipeId]);
            } else {
              this.router.navigateByUrl('/recipes');
            }
          }, 2000);
        } else {
          this.error = response.message || 'Failed to create recipe';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to create recipe';
        this.loading = false;
        console.error('Create recipe error:', err);
      }
    });
  }
}
