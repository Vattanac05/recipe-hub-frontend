import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService, DashboardData } from '../../core/services/dashboard';
import { Auth } from '../../core/services/auth';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-banner bg-primary text-white d-flex flex-column align-items-center justify-content-center py-5 mb-5">
      <div class="container text-center">
        <h1 class="display-4 fw-bold mb-2">Recipe Management System</h1>
        <p class="lead mb-1">A comprehensive recipe and inventory management solution for modern kitchens.</p>
        <div class="mb-2" *ngIf="dashboardData">
          <span class="fw-semibold">Student:</span> {{ dashboardData.user.fullname }}
          <span class="ms-3 fw-semibold">ID:</span> {{ dashboardData.user.userId }}
        </div>
        <span class="badge bg-light text-dark mb-2" *ngIf="dashboardData">
          {{ dashboardData.user.role | titlecase }}
        </span>
      </div>
    </div>

    <div class="container">
      <div *ngIf="loading && !dashboardData" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">Loading dashboard...</p>
      </div>
      <div *ngIf="error" class="alert alert-danger" role="alert">{{ error }}</div>
      <div *ngIf="dashboardData && !loading">
        <!-- Stats Cards Row -->
        <div class="row mb-5 g-4 justify-content-center">
          <div class="col-12 col-sm-6 col-lg-3" *ngFor="let card of statCards">
            <div class="card shadow stat-card text-center border-3 border-{{ card.border }} h-100">
              <div class="card-body py-4">
                <div [ngClass]="'display-5 fw-bold text-' + card.border + ' mb-2'">
                  {{ card.value }}
                </div>
                <div class="card-title fw-semibold">{{ card.title }}</div>
              </div>
            </div>
          </div>
        </div>
        <!-- Actions Row -->
        <div class="row g-4 mb-2">
          <div class="col-12 col-md-6 col-lg-4">
            <div class="card">
              <div class="card-header bg-primary text-white">Recipe Actions</div>
              <div class="card-body d-grid gap-2">
                <a routerLink="/recipes/create" class="btn btn-outline-primary">Add Recipe</a>
                <a routerLink="/recipes" class="btn btn-outline-primary">View Recipes</a>
              </div>
            </div>
          </div>
          <div class="col-12 col-md-6 col-lg-4">
            <div class="card">
              <div class="card-header bg-success text-white">Inventory Actions</div>
              <div class="card-body d-grid gap-2">
                <a routerLink="/inventory/add" class="btn btn-outline-success">Add Item</a>
                <a routerLink="/inventory" class="btn btn-outline-success">View Inventory</a>
              </div>
            </div>
          </div>
          <div class="col-12 col-lg-4">
            <div class="card">
              <div class="card-header bg-info text-white">Quick Stats</div>
              <div class="card-body">
                <ul class="list-group list-group-flush">
                  <li class="list-group-item d-flex justify-content-between"><span>Total Users:</span> <strong>{{ dashboardData.stats.totalUsers || 0 }}</strong></li>
                  <li class="list-group-item d-flex justify-content-between"><span>Your Role:</span> <strong>{{ dashboardData.user.role | titlecase }}</strong></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <!-- Real-time update note -->
        <div class="text-center mt-4">
          <small class="text-muted">
            <i class="bi bi-arrow-repeat"></i> Statistics auto-refresh every 30s
          </small>
        </div>
      </div>
    </div>
    <footer class="dash-footer text-center mt-5 text-muted small pb-3 pt-4">
      <hr>
      <div>Recipe Management System &mdash; <span class="fw-semibold">Student ID: 123456</span></div>
      <div class="d-flex justify-content-center mt-2 small">
        <a routerLink="/dashboard" class="mx-2 text-decoration-none">Dashboard</a>
        <a routerLink="/recipes" class="mx-2 text-decoration-none">Recipes</a>
        <a routerLink="/inventory" class="mx-2 text-decoration-none">Inventory</a>
      </div>
      <div class="mt-1">Monash University &mdash; FIT2095 Assignment 3</div>
    </footer>
  `,
  styles: [`
    .dashboard-banner {
      background: #0d6efd;
      background: linear-gradient(90deg, #0d6efd 60%, #6c757d 100%); /* Make slightly more blue, less gray */
      color: white;
    }
    .stat-card {
      transition: transform 0.2s;
      cursor: pointer;
      border-radius: 0.85rem;
      min-height: 145px;
    }
    .stat-card:hover { transform: scale(1.04); box-shadow: 0 4px 16px rgba(0,0,0,0.14); }
    .fw-semibold { font-weight: 600 !important; }
    .dash-footer { background: none !important; }
  `]
})
export class Dashboard implements OnInit {
  dashboardData: DashboardData | null = null;
  loading = true;
  error = '';
  statCards = [] as { title: string; value: any; border: string; }[];

  constructor(
    private dashboardService: DashboardService,
    private auth: Auth
  ) {}

  ngOnInit() {
    this.loadDashboard();
    this.dashboardService.getDashboardDataRealtime().subscribe({
      next: (data) => {
        if (data.success) {
          this.dashboardData = data;
          this.prepareCards();
        }
      },
      error: (err) => {
        console.error('Error updating dashboard:', err);
      }
    });
  }

  loadDashboard() {
    this.loading = true;
    this.error = '';
    
    this.dashboardService.getDashboardData().subscribe({
      next: (data) => {
        if (data.success) {
          this.dashboardData = data;
        } else {
          this.error = data.message || 'Failed to load dashboard';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load dashboard statistics';
        this.loading = false;
        console.error('Dashboard error:', err);
      }
    });
  }

  prepareCards() {
    if (!this.dashboardData) { this.statCards = []; return; }
    this.statCards = [
      { title: 'Total Recipes', value: this.dashboardData.stats.totalRecipes || 0, border: 'primary' },
      { title: 'Total Inventory', value: this.dashboardData.stats.totalInventoryItems || 0, border: 'success' },
      { title: 'Inventory Value', value: '$' + (this.dashboardData.stats.inventoryValue || 0).toFixed(2), border: 'warning' },
      { title: 'Total Cuisines', value: this.dashboardData.stats.totalCuisines || 0, border: 'info' },
    ];
  }
}

