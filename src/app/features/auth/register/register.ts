import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-light">
      <div class="col-12 col-md-7 col-lg-5">
        <div class="card shadow-lg fade-in">
          <div class="card-header bg-primary text-white text-center">
            <h5 class="mb-0">Task 1: User Registration</h5>
          </div>
          <div class="card-body p-4">
            <div class="alert alert-danger alert-dismissible fade show" role="alert" *ngIf="error">
              {{ error }}
              <button type="button" class="btn-close" (click)="error = ''" aria-label="Close"></button>
            </div>
            <div class="alert alert-success alert-dismissible fade show" role="alert" *ngIf="success">
              {{ success }}
              <button type="button" class="btn-close" (click)="success = ''" aria-label="Close"></button>
            </div>
            <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
              <div class="mb-3">
                <label for="fullname" class="form-label">Full Name *</label>
                <input
                  type="text"
                  class="form-control"
                  id="fullname"
                  formControlName="fullname"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="email" class="form-label">Email *</label>
                <input
                  type="email"
                  class="form-control"
                  id="email"
                  formControlName="email"
                  required
                  autocomplete="username"
                />
              </div>
              <div class="mb-3">
                <label for="password" class="form-label">Password *</label>
                <input
                  type="password"
                  class="form-control"
                  id="password"
                  formControlName="password"
                  required
                  autocomplete="new-password"
                />
                <div class="form-text">
                  Must be at least 8 characters, with upper, lower, number, and symbol.
                </div>
              </div>
              <div class="mb-3">
                <label for="role" class="form-label">Role *</label>
                <select class="form-select" id="role" formControlName="role" required>
                  <option value="">Select Role</option>
                  <option value="chef">Chef</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div class="mb-3">
                <label for="phone" class="form-label">Phone *</label>
                <input
                  type="text"
                  class="form-control"
                  id="phone"
                  formControlName="phone"
                  required
                  placeholder="+923001234567"
                />
              </div>
              <div class="d-grid gap-2">
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid || loading">
                  {{ loading ? 'Registering...' : 'Register' }}
                </button>
              </div>
            </form>
            <div class="text-center mt-4">
              <a routerLink="/login-34676031" class="text-primary fw-semibold">Already have an account? Login</a>
            </div>
          </div>
        </div>
        <footer class="text-muted small text-center mt-3 p-2">
          <hr />
          <div>Recipe Management System</div>
          <div>Student ID: 123456</div>
          <div class="d-flex justify-content-center mt-2">
            <a routerLink="/dashboard" class="text-decoration-none mx-2">Dashboard</a>
            <a routerLink="/recipes" class="text-decoration-none mx-2">Recipes</a>
            <a routerLink="/inventory" class="text-decoration-none mx-2">Inventory</a>
          </div>
          <div class="mt-2">Information | Monash University | FIT2095 Assignment 3</div>
        </footer>
      </div>
    </div>
  `,
  styles: `
    .min-vh-100 {
      min-height: 100vh;
    }
    .card {
      border-radius: 0.5rem;
    }
    .card-header {
      border-top-left-radius: 0.5rem !important;
      border-top-right-radius: 0.5rem !important;
    }
    form .form-label {
      font-weight: 500;
    }
    footer {
      font-size: 0.96rem;
      background: none !important;
    }
    .fade-in {
      animation: fadeIn 0.5s;
    }
  `,
})
export class Register {
  readonly PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
  readonly INTL_PHONE_REGEX = /^\+?[1-9]\d{7,14}$/;

  form: FormGroup;
  loading = false;
  error = '';
  success = '';

  constructor(private fb: FormBuilder, private auth: Auth, private router: Router) {
    this.form = this.fb.group({
      fullname: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(this.PASSWORD_REGEX)]],
      role: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(this.INTL_PHONE_REGEX)]],
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.success = '';
    this.auth.signup(this.form.value).subscribe({
      next: (res) => {
        if (res?.success) {
          this.success = 'User registered successfully!';
          this.form.reset();
          setTimeout(() => {
            this.router.navigateByUrl('/login-34676031');
          }, 1500);
        } else {
          this.error = res?.message || 'Error registering user';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Network error. Please try again.';
        this.loading = false;
      },
    });
  }
}

