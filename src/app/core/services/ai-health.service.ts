import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface HealthConcern {
  issue: string;
  severity: 'High' | 'Medium' | 'Low';
  impact: string;
}

export interface HealthSuggestion {
  suggestion: string;
  reason: string;
  ingredientToReplace?: string | null;
  replacement?: string | null;
}

export interface NutritionalHighlights {
  calories: string;
  protein: string;
  carbs: string;
  fats: string;
}

export interface HealthAnalysis {
  healthScore: number;
  healthLevel: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  summary: string;
  concerns: HealthConcern[];
  suggestions: HealthSuggestion[];
  positiveAspects: string[];
  nutritionalHighlights: NutritionalHighlights;
  recipeTitle?: string;
  recipeId?: string;
  analyzedAt?: string;
}

export interface HealthAnalysisResponse {
  success: boolean;
  analysis?: HealthAnalysis;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AiHealthService {
  constructor(private api: ApiService) {}

  analyzeRecipe(recipeId: string): Observable<HealthAnalysisResponse> {
    return this.api.post<HealthAnalysisResponse>(
      '/api/recipe-health-analysis-34676031',
      { recipeId }
    );
  }

  getHealthScoreColor(score: number): string {
    if (score >= 80) return 'success'; // Green
    if (score >= 60) return 'info'; // Blue
    if (score >= 40) return 'warning'; // Yellow
    return 'danger'; // Red
  }

  getHealthLevelBadgeClass(level: string): string {
    switch (level) {
      case 'Excellent':
        return 'bg-success';
      case 'Good':
        return 'bg-info';
      case 'Fair':
        return 'bg-warning';
      case 'Poor':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  getSeverityBadgeClass(severity: string): string {
    switch (severity) {
      case 'High':
        return 'bg-danger';
      case 'Medium':
        return 'bg-warning';
      case 'Low':
        return 'bg-info';
      default:
        return 'bg-secondary';
    }
  }
}

