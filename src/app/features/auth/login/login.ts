import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-light">
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card shadow-lg fade-in">
          <div class="card-header bg-success text-white text-center">
            <h5 class="mb-0">Task 1: User Login</h5>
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
                  autocomplete="current-password"
                />
              </div>
              <div class="d-grid gap-2">
                <button type="submit" class="btn btn-success" [disabled]="form.invalid || loading">
                  {{ loading ? 'Logging in...' : 'Login' }}
                </button>
              </div>
            </form>
            <div class="text-center mt-4">
              <a routerLink="/signup-34676031" class="text-primary fw-semibold">Don't have an account? Register</a>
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
export class Login {
  form: FormGroup;
  loading = false;
  error = '';
  success = '';

  constructor(private fb: FormBuilder, private auth: Auth, private router: Router) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.success = '';
    const { email, password } = this.form.value;
    
    console.log('Attempting login...');
    
    this.auth.login(email, password).subscribe({
      next: (res) => {
        console.log('Login response:', res);
        if (res?.success) {
          this.success = 'Login successful! Redirecting...';
          console.log('Login successful, redirecting to dashboard');
          setTimeout(() => {
            this.router.navigateByUrl('/dashboard');
          }, 1500);
        } else {
          this.error = res?.message || 'Invalid credentials';
          console.error('Login failed:', res?.message);
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Login error:', err);
        this.error = err?.error?.message || 'Network error. Please try again.';
        this.loading = false;
      }
    });
  }
}

