import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface InventoryItem {
  inventoryId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  purchaseDate: string;
  expirationDate: string;
  location: string;
  cost: number;
  createdDate: string;
  isShared: boolean;
  addedByUser?: {
    fullname: string;
    email: string;
  };
}

export interface InventoryCreatePayload {
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  purchaseDate: string;
  expirationDate: string;
  location: string;
  cost: number;
}

export interface InventoryResponse {
  success: boolean;
  message?: string;
  inventory?: InventoryItem[];
  inventoryItem?: InventoryItem;
  analytics?: {
    totalItems: number;
    totalValue: number;
    categoryBreakdown: { [key: string]: number };
  };
}

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  constructor(private api: ApiService) {}

  // Get all inventory items
  listInventory(filters?: { category?: string; location?: string }): Observable<InventoryResponse> {
    let url = '/inventory-VattanacHeng-34676031';
    if (filters) {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.location) params.append('location', filters.location);
      if (params.toString()) url += `?${params.toString()}`;
    }
    return this.api.get<InventoryResponse>(url);
  }

  // Get single inventory item by ID
  getInventoryItem(inventoryId: string): Observable<InventoryResponse> {
    return this.api.get<InventoryResponse>(`/inventory-${inventoryId}-VattanacHeng-34676031`);
  }

  // Create new inventory item
  createInventoryItem(payload: InventoryCreatePayload): Observable<InventoryResponse> {
    return this.api.post<InventoryResponse>('/inventory-add-VattanacHeng-34676031', payload);
  }

  // Update inventory item
  updateInventoryItem(inventoryId: string, payload: InventoryCreatePayload): Observable<InventoryResponse> {
    return this.api.put<InventoryResponse>(`/inventory-update-${inventoryId}-VattanacHeng-34676031`, payload);
  }

  // Delete inventory item
  deleteInventoryItem(inventoryId: string): Observable<InventoryResponse> {
    return this.api.delete<InventoryResponse>(`/inventory-${inventoryId}-VattanacHeng-34676031`);
  }

  // Get stock alerts
  getStockAlerts(): Observable<any> {
    return this.api.get('/stock-alerts-detailed-VattanacHeng-34676031');
  }

  // Calculate days until expiration
  getDaysUntilExpiration(expirationDate: string): number {
    const today = new Date();
    const expiry = new Date(expirationDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  // Get expiration status for styling
  getExpirationStatus(expirationDate: string): 'expired' | 'warning' | 'good' {
    const days = this.getDaysUntilExpiration(expirationDate);
    if (days < 0) return 'expired';
    if (days <= 7) return 'warning';
    return 'good';
  }
}

