import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { InventoryService, InventoryItem } from '../../core/services/inventory.service';

@Component({
  selector: 'app-inventory-list',
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container mt-4 mb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="fw-bold">Inventory Management <span class="fs-5 fw-normal">({{ filteredInventory.length }})</span></h2>
        <a routerLink="/inventory/add" class="btn btn-success btn-lg shadow-sm">Add New Item</a>
      </div>

      <!-- Analytics Cards -->
      <div class="row g-3 mb-4 fade-in" *ngIf="analytics">
        <div class="col-md-4 col-12"><div class="card bg-primary text-white shadow-sm"><div class="card-body"><h5 class="mb-0">Total Items</h5><h3 class="mt-2">{{ analytics.totalItems }}</h3></div></div></div>
        <div class="col-md-4 col-12"><div class="card bg-success text-white shadow-sm"><div class="card-body"><h5 class="mb-0">Total Value</h5><h3 class="mt-2">{{ '$' + analytics.totalValue.toFixed(2) }}</h3></div></div></div>
        <div class="col-md-4 col-12"><div class="card bg-warning text-dark shadow-sm"><div class="card-body"><h5 class="mb-0">Expiring Soon</h5><h3 class="mt-2">{{ expiringSoonCount }}</h3><small>Within 7 days</small></div></div></div>
      </div>

      <!-- Filters -->
      <div class="card mb-4 shadow-sm fade-in">
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-4">
              <label for="categoryFilter" class="form-label">Filter by Category</label>
              <select id="categoryFilter" class="form-select" [(ngModel)]="selectedCategory" (change)="applyFilters()">
                <option value="">All Categories</option>
                <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
              </select>
            </div>
            <div class="col-md-4">
              <label for="locationFilter" class="form-label">Filter by Location</label>
              <select id="locationFilter" class="form-select" [(ngModel)]="selectedLocation" (change)="applyFilters()">
                <option value="">All Locations</option>
                <option *ngFor="let loc of locations" [value]="loc">{{ loc }}</option>
              </select>
            </div>
            <div class="col-md-4">
              <label for="expirationFilter" class="form-label">Filter by Expiration</label>
              <select id="expirationFilter" class="form-select" [(ngModel)]="selectedExpiration" (change)="applyFilters()">
                <option value="">All Items</option>
                <option value="expired">Expired</option>
                <option value="warning">Expiring Soon (≤7 days)</option>
                <option value="good">Good (>7 days)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="loading && inventory.length === 0" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>
        <p class="mt-3">Loading inventory...</p>
      </div>
      <div *ngIf="error" class="alert alert-danger alert-dismissible fade show" role="alert">
        {{ error }}
        <button type="button" class="btn-close" (click)="error = ''" aria-label="Close"></button>
      </div>
      <div *ngIf="success" class="alert alert-success alert-dismissible fade show" role="alert">
        {{ success }}
        <button type="button" class="btn-close" (click)="success = ''" aria-label="Close"></button>
      </div>
      <div *ngIf="!loading && filteredInventory.length === 0 && inventory.length === 0" class="text-center py-5"><h4>No Inventory Items Found</h4><p class="text-muted">Add your first inventory item to get started.</p><a routerLink="/inventory/add" class="btn btn-success btn-lg">Add Item</a></div>
      <div *ngIf="!loading && filteredInventory.length === 0 && inventory.length > 0" class="text-center py-5"><h4>No Items Match Your Filters</h4><p class="text-muted">Try adjusting your filter criteria.</p><button class="btn btn-secondary" (click)="clearFilters()">Clear Filters</button></div>

      <div *ngIf="filteredInventory.length > 0" class="table-responsive fade-in">
        <table class="table table-hover align-middle shadow-sm mt-3">
          <thead class="table-success text-center">
            <tr><th>Item Name</th><th>Category</th><th>Quantity</th><th>Location</th><th>Cost</th><th>Purchase Date</th><th>Expiration Date</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of filteredInventory" [ngClass]="getRowClass(item.expirationDate)">
              <td><strong>{{ item.ingredientName }}</strong></td>
              <td>{{ item.category }}</td>
              <td>{{ item.quantity }} {{ item.unit }}</td>
              <td>{{ item.location }}</td>
              <td>{{ '$' + item.cost.toFixed(2) }}</td>
              <td>{{ formatDate(item.purchaseDate) }}</td>
              <td>{{ formatDate(item.expirationDate) }}<span class="badge ms-2" [ngClass]="getExpirationBadgeClass(item.expirationDate)">{{ getExpirationText(item.expirationDate) }}</span></td>
              <td><span class="badge" [ngClass]="getStockBadgeClass(item.quantity)">{{ getStockStatus(item.quantity) }}</span></td>
              <td>
                <div class="d-flex gap-2 justify-content-center flex-wrap">
                  <button class="btn btn-outline-warning btn-sm" (click)="editItem(item.inventoryId)"><i class="bi bi-pencil"></i> Edit</button>
                  <button class="btn btn-outline-danger btn-sm" (click)="confirmDelete(item)"><i class="bi bi-trash"></i> Delete</button>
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
    .fw-semibold { font-weight: 600 !important; }
  `]
})
export class InventoryList implements OnInit {
  inventory: InventoryItem[] = [];
  filteredInventory: InventoryItem[] = [];
  loading = true;
  error = '';
  success = '';
  analytics: any = null;
  
  // Filter properties
  selectedCategory = '';
  selectedLocation = '';
  selectedExpiration = '';
  categories: string[] = [];
  locations: string[] = [];
  expiringSoonCount = 0;

  constructor(
    private inventoryService: InventoryService
  ) {}

  ngOnInit() {
    this.loadInventory();
  }

  loadInventory() {
    this.loading = true;
    this.error = '';
    
    this.inventoryService.listInventory().subscribe({
      next: (response) => {
        if (response.success && response.inventory) {
          this.inventory = response.inventory;
          this.filteredInventory = [...this.inventory];
          this.analytics = response.analytics;
          this.extractFilterOptions();
          this.calculateExpiringSoon();
        } else {
          this.error = response.message || 'Failed to load inventory';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load inventory';
        this.loading = false;
        console.error('Inventory list error:', err);
      }
    });
  }

  extractFilterOptions() {
    // Extract unique categories and locations
    this.categories = [...new Set(this.inventory.map(item => item.category))].sort();
    this.locations = [...new Set(this.inventory.map(item => item.location))].sort();
  }

  calculateExpiringSoon() {
    this.expiringSoonCount = this.inventory.filter(item => {
      const status = this.inventoryService.getExpirationStatus(item.expirationDate);
      return status === 'warning' || status === 'expired';
    }).length;
  }

  applyFilters() {
    this.filteredInventory = this.inventory.filter(item => {
      let matches = true;
      
      if (this.selectedCategory && item.category !== this.selectedCategory) {
        matches = false;
      }
      
      if (this.selectedLocation && item.location !== this.selectedLocation) {
        matches = false;
      }
      
      if (this.selectedExpiration) {
        const status = this.inventoryService.getExpirationStatus(item.expirationDate);
        if (status !== this.selectedExpiration) {
          matches = false;
        }
      }
      
      return matches;
    });
  }

  clearFilters() {
    this.selectedCategory = '';
    this.selectedLocation = '';
    this.selectedExpiration = '';
    this.applyFilters();
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  getExpirationText(expirationDate: string): string {
    const days = this.inventoryService.getDaysUntilExpiration(expirationDate);
    if (days < 0) return 'EXPIRED';
    if (days === 0) return 'Expires Today';
    if (days === 1) return 'Expires Tomorrow';
    if (days <= 7) return `${days} days left`;
    return 'Good';
  }

  getExpirationBadgeClass(expirationDate: string): string {
    const status = this.inventoryService.getExpirationStatus(expirationDate);
    if (status === 'expired') return 'bg-danger';
    if (status === 'warning') return 'bg-warning text-dark';
    return 'bg-success';
  }

  getRowClass(expirationDate: string): string {
    const status = this.inventoryService.getExpirationStatus(expirationDate);
    if (status === 'expired') return 'bg-danger-light';
    if (status === 'warning') return 'bg-warning-light';
    return '';
  }

  getStockBadgeClass(quantity: number): string {
    if (quantity <= 0) return 'bg-danger';
    if (quantity <= 10) return 'bg-warning text-dark';
    return 'bg-success';
  }

  getStockStatus(quantity: number): string {
    if (quantity <= 0) return 'Out of Stock';
    if (quantity <= 10) return 'Low Stock';
    return 'In Stock';
  }

  editItem(inventoryId: string) {
    window.location.href = `/inventory/${inventoryId}/edit`;
  }

  confirmDelete(item: InventoryItem) {
    if (confirm(`Delete "${item.ingredientName}"?`)) {
      this.deleteItem(item.inventoryId, item.ingredientName);
    }
  }

  deleteItem(inventoryId: string, name: string) {
    this.inventoryService.deleteInventoryItem(inventoryId).subscribe({
      next: (response) => {
        if (response.success) {
          this.success = `Item "${name}" deleted successfully!`;
          // Remove item from list
          this.inventory = this.inventory.filter(i => i.inventoryId !== inventoryId);
          this.applyFilters();
          this.calculateExpiringSoon();
          setTimeout(() => this.success = '', 3000);
        } else {
          this.error = response.message || 'Failed to delete item';
        }
      },
      error: (err) => {
        this.error = 'Failed to delete item';
        console.error('Delete inventory error:', err);
      }
    });
  }
}

