import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { PwaService } from '../../../core/services/pwa.service';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterLink],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container-fluid">
        <a class="navbar-brand" routerLink="/dashboard">
          <img src="assets/logo.svg" alt="Recipe Hub" height="30" class="me-2" *ngIf="false">
          Recipe Hub
        </a>
        <button 
          class="navbar-toggler" 
          type="button" 
          (click)="isCollapsed = !isCollapsed"
          aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" [class.show]="!isCollapsed">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0" *ngIf="auth.isLoggedIn()">
            <li class="nav-item">
              <a class="nav-link" routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/recipes" routerLinkActive="active">Recipes</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/inventory" routerLinkActive="active">Inventory</a>
            </li>
          </ul>
          <div class="d-flex align-items-center gap-2">
            <button 
              *ngIf="showInstallButton" 
              class="btn btn-sm btn-success"
              (click)="installPwa()"
              title="Install Recipe Hub">
              📱 Install App
            </button>
            <span class="navbar-text text-light me-2" *ngIf="auth.isLoggedIn() && currentUser">
              Welcome, {{ currentUser.fullname }}
            </span>
            <button 
              *ngIf="auth.isLoggedIn()" 
              class="btn btn-sm btn-outline-light"
              (click)="onLogout()">
              Logout
            </button>
            <div *ngIf="!auth.isLoggedIn()">
              <a routerLink="/login-34676031" class="btn btn-sm btn-outline-light me-2">Login</a>
              <a routerLink="/signup-34676031" class="btn btn-sm btn-light">Sign Up</a>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar-brand {
      font-weight: bold;
      font-size: 1.5rem;
    }
    .nav-link.active {
      color: #fff !important;
      font-weight: bold;
    }
  `]
})
export class Header implements OnInit {
  isCollapsed = true;
  showInstallButton = false;

  constructor(
    public auth: Auth, 
    private router: Router,
    private pwaService: PwaService
  ) {}

  ngOnInit() {
    // Check if app can be installed
    setTimeout(() => {
      this.showInstallButton = this.pwaService.canInstall();
    }, 1000);
  }

  get currentUser() {
    return this.auth.currentUser();
  }

  async installPwa() {
    await this.pwaService.install();
    this.showInstallButton = false;
  }

  onLogout() {
    this.auth.logout().subscribe({
      next: () => {
        this.router.navigateByUrl('/login-34676031');
      },
      error: () => {
        // Clear state even if API fails
        localStorage.clear();
        this.router.navigateByUrl('/login-34676031');
      }
    });
  }
}

