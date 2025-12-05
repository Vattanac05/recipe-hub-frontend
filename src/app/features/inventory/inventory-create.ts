import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InventoryService } from '../../core/services/inventory.service';

@Component({
  selector: 'app-inventory-create',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-md-8">
          <div class="card">
            <div class="card-header bg-success text-white">
              <h3>Add New Inventory Item</h3>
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
                  <label for="ingredientName" class="form-label">Ingredient Name *</label>
                  <input
                    type="text"
                    class="form-control"
                    id="ingredientName"
                    formControlName="ingredientName"
                    placeholder="e.g., Tomatoes, Olive Oil"
                    required
                  />
                  <div *ngIf="form.get('ingredientName')?.invalid && form.get('ingredientName')?.touched" class="text-danger">
                    Ingredient name is required
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-4 mb-3">
                    <label for="quantity" class="form-label">Quantity *</label>
                    <input
                      type="number"
                      class="form-control"
                      id="quantity"
                      formControlName="quantity"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  <div class="col-md-4 mb-3">
                    <label for="unit" class="form-label">Unit *</label>
                    <select class="form-select" id="unit" formControlName="unit" required>
                      <option value="">Select unit</option>
                      <option value="kg">Kilograms (kg)</option>
                      <option value="g">Grams (g)</option>
                      <option value="L">Liters (L)</option>
                      <option value="mL">Milliliters (mL)</option>
                      <option value="pieces">Pieces</option>
                      <option value="dozen">Dozen</option>
                      <option value="lbs">Pounds (lbs)</option>
                      <option value="oz">Ounces (oz)</option>
                    </select>
                  </div>
                  <div class="col-md-4 mb-3">
                    <label for="cost" class="form-label">Cost ($) *</label>
                    <input
                      type="number"
                      class="form-control"
                      id="cost"
                      formControlName="cost"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label for="category" class="form-label">Category *</label>
                    <select class="form-select" id="category" formControlName="category" required>
                      <option value="">Select category</option>
                      <option value="Vegetables">Vegetables</option>
                      <option value="Fruits">Fruits</option>
                      <option value="Dairy">Dairy</option>
                      <option value="Meat">Meat</option>
                      <option value="Seafood">Seafood</option>
                      <option value="Grains">Grains</option>
                      <option value="Spices">Spices</option>
                      <option value="Oils">Oils</option>
                      <option value="Beverages">Beverages</option>
                      <option value="Condiments">Condiments</option>
                      <option value="Bakery">Bakery</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div class="col-md-6 mb-3">
                    <label for="location" class="form-label">Storage Location *</label>
                    <select class="form-select" id="location" formControlName="location" required>
                      <option value="">Select location</option>
                      <option value="Main Kitchen">Main Kitchen</option>
                      <option value="Walk-in Cooler">Walk-in Cooler</option>
                      <option value="Freezer">Freezer</option>
                      <option value="Dry Storage">Dry Storage</option>
                      <option value="Refrigerator">Refrigerator</option>
                      <option value="Pantry">Pantry</option>
                      <option value="Prep Station">Prep Station</option>
                    </select>
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label for="purchaseDate" class="form-label">Purchase Date *</label>
                    <input
                      type="date"
                      class="form-control"
                      id="purchaseDate"
                      formControlName="purchaseDate"
                      required
                    />
                  </div>
                  <div class="col-md-6 mb-3">
                    <label for="expirationDate" class="form-label">Expiration Date *</label>
                    <input
                      type="date"
                      class="form-control"
                      id="expirationDate"
                      formControlName="expirationDate"
                      required
                    />
                    <div class="form-text">
                      Items expiring within 7 days will be highlighted in the inventory list
                    </div>
                  </div>
                </div>

                <div class="d-grid gap-2 d-md-flex justify-content-md-end">
                  <a routerLink="/inventory" class="btn btn-secondary me-md-2">Cancel</a>
                  <button type="submit" class="btn btn-success" [disabled]="form.invalid || loading">
                    {{ loading ? 'Adding...' : 'Add Item' }}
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
export class InventoryCreate {
  form: FormGroup;
  loading = false;
  error = '';
  success = '';

  constructor(
    private fb: FormBuilder,
    private inventoryService: InventoryService,
    private router: Router
  ) {
    // Set default purchase date to today
    const today = new Date().toISOString().split('T')[0];
    
    this.form = this.fb.group({
      ingredientName: ['', [Validators.required]],
      quantity: [null, [Validators.required, Validators.min(0)]],
      unit: ['', [Validators.required]],
      category: ['', [Validators.required]],
      purchaseDate: [today, [Validators.required]],
      expirationDate: ['', [Validators.required]],
      location: ['', [Validators.required]],
      cost: [null, [Validators.required, Validators.min(0)]]
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      return;
    }

    // Validate expiration date is after purchase date
    const purchaseDate = new Date(this.form.value.purchaseDate);
    const expirationDate = new Date(this.form.value.expirationDate);
    
    if (expirationDate <= purchaseDate) {
      this.error = 'Expiration date must be after purchase date';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.inventoryService.createInventoryItem(this.form.value).subscribe({
      next: (response) => {
        if (response.success) {
          this.success = 'Inventory item added successfully!';
          this.form.reset();
          // Reset purchase date to today
          const today = new Date().toISOString().split('T')[0];
          this.form.patchValue({ purchaseDate: today });
          setTimeout(() => {
            this.router.navigateByUrl('/inventory');
          }, 2000);
        } else {
          this.error = response.message || 'Failed to add inventory item';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to add inventory item';
        this.loading = false;
        console.error('Create inventory error:', err);
      }
    });
  }
}

