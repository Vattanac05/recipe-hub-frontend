import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, interval, switchMap, startWith } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DashboardStats {
  totalRecipes?: number;
  totalInventoryItems?: number;
  inventoryValue?: number;
  totalCuisines?: number;
  totalCategories?: number;
  totalUsers?: number;
}

export interface DashboardData {
  success: boolean;
  stats: DashboardStats;
  user: {
    userId: string;
    fullname: string;
    email: string;
    role: string;
  };
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly baseUrl = environment.apiUrl;
  private readonly studentId = environment.studentId;

  constructor(private http: HttpClient) {}

  getDashboardData(): Observable<DashboardData> {
    return this.http.get<DashboardData>(
      `${this.baseUrl}/api/dashboard-stats-${this.studentId}`,
      { withCredentials: true }
    );
  }

  // Real-time updates: Refresh data every 30 seconds
  getDashboardDataRealtime(): Observable<DashboardData> {
    return interval(30000).pipe(
      startWith(0),
      switchMap(() => this.getDashboardData())
    );
  }

  getSystemStats(): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/hd-task2/system-stats-VattanacHeng-${this.studentId}`,
      { withCredentials: true }
    );
  }
}

