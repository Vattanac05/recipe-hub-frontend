import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container min-vh-100 d-flex flex-column justify-content-center align-items-center">
      <div class="col-12 col-md-8">
        <div class="card shadow-lg p-4 fade-in">
          <div class="card-body text-center">
            <h1 class="display-1 text-danger">404</h1>
            <h2 class="mb-4 fw-bold">Page Not Found</h2>
            <div class="mb-4 lead text-muted">Oops! The page you are looking for does not exist.</div>
            <div class="mb-4">
              <a routerLink="/dashboard" class="btn btn-primary btn-lg me-2 mb-2"><i class="bi bi-house-door"></i> Go to Dashboard</a>
              <a routerLink="/login-34676031" class="btn btn-outline-secondary btn-lg mb-2"><i class="bi bi-box-arrow-in-right"></i> Go to Login</a>
            </div>
            <div class="mt-5">
              <h4 class="mb-3">Quick Links</h4>
              <div class="d-flex justify-content-center gap-3 flex-wrap">
                <a routerLink="/dashboard" class="text-decoration-none">
                  <div class="card quick-link-card bg-primary text-white" style="width: 145px;">
                    <div class="card-body text-center">
                      <i class="bi bi-speedometer2 fs-1"></i>
                      <p class="mt-2 mb-0">Dashboard</p>
                    </div>
                  </div>
                </a>
                <a routerLink="/recipes" class="text-decoration-none">
                  <div class="card quick-link-card bg-success text-white" style="width: 145px;">
                    <div class="card-body text-center">
                      <i class="bi bi-book fs-1"></i>
                      <p class="mt-2 mb-0">Recipes</p>
                    </div>
                  </div>
                </a>
                <a routerLink="/inventory" class="text-decoration-none">
                  <div class="card quick-link-card bg-warning text-dark" style="width: 145px;">
                    <div class="card-body text-center">
                      <i class="bi bi-box-seam fs-1"></i>
                      <p class="mt-2 mb-0">Inventory</p>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
        <footer class="text-muted small text-center mt-4 fade-in">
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
    </div>
  `,
  styles: [`
    .fade-in { animation: fadeIn 0.5s; }
    .display-1 { font-size: 7rem; font-weight: 700; line-height: 1; }
    .quick-link-card { transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; border-radius: 0.65rem; }
    .quick-link-card:hover { transform: translateY(-5px); box-shadow: 0 4px 8px rgba(0,0,0,0.17); }
    @media (max-width: 768px) {
      .display-1 { font-size: 4rem; }
    }
  `]
})
export class NotFound {}

