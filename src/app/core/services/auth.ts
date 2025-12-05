import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';

export type UserRole = 'admin' | 'chef' | 'manager';

export interface SignupPayload {
  fullname: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  token?: string;
  userId?: string;
  fullname?: string;
  email?: string;
  role?: UserRole;
  [key: string]: any;
}

export interface UserSession {
  userId: string;
  fullname: string;
  email: string;
  role: UserRole;
  token: string;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  // Track authentication state
  private _isLoggedIn = signal<boolean>(this.checkInitialAuth());
  private _currentUser = signal<UserSession | null>(this.loadUserFromStorage());

  constructor(private api: ApiService) {}

  // Check if user was logged in (from localStorage)
  private checkInitialAuth(): boolean {
    return localStorage.getItem('isLoggedIn') === 'true';
  }

  // Load user data from localStorage
  private loadUserFromStorage(): UserSession | null {
    const userData = localStorage.getItem('currentUser');
    return userData ? JSON.parse(userData) : null;
  }

  // Save auth state
  private saveAuthState(user: UserSession) {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('authToken', user.token);
    this._isLoggedIn.set(true);
    this._currentUser.set(user);
  }

  // Clear auth state
  private clearAuthState() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    this._isLoggedIn.set(false);
    this._currentUser.set(null);
  }

  // Get auth token
  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  // Public getters
  isLoggedIn(): boolean {
    return this._isLoggedIn();
  }

  get currentUser() {
    return this._currentUser;
  }

  signup(payload: SignupPayload): Observable<ApiResponse> {
    return this.api.post<ApiResponse>(`/signup-34676031`, payload).pipe(
      tap(res => {
        if (res?.success && res.token) {
          // Save user session after signup
          const user: UserSession = {
            userId: res.userId || 'User',
            fullname: res.fullname || payload.fullname,
            email: res.email || payload.email,
            role: res.role || payload.role,
            token: res.token
          };
          this.saveAuthState(user);
        }
      })
    );
  }

  login(email: string, password: string): Observable<ApiResponse> {
    return this.api.post<ApiResponse>(`/login-34676031`, { email, password }).pipe(
      tap(res => {
        if (res?.success && res.token) {
          // Save user session
          const user: UserSession = {
            userId: res.userId || 'User',
            fullname: res.fullname || email,
            email: res.email || email,
            role: res.role || 'chef',
            token: res.token
          };
          this.saveAuthState(user);
        }
      })
    );
  }

  logout(): Observable<ApiResponse> {
    // Clear state immediately (don't wait for API)
    this.clearAuthState();
    
    // Call logout API (but don't wait for it)
    return this.api.get<ApiResponse>(`/logout-34676031`);
  }

  // Clear auth state without API call (for 401 errors)
  clearAuthStateOnly(): void {
    this.clearAuthState();
  }
}
