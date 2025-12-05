import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Language {
  code: string;
  name: string;
}

export interface TranslatedRecipe {
  title: string;
  ingredients: string[];
  instructions: string[];
  cuisineType: string;
  mealType: string;
  difficulty: string;
  targetLanguage: string;
  targetLanguageName: string;
  originalTitle: string;
  originalIngredients: string[];
  originalInstructions: string[];
  translatedAt: string;
}

export interface TranslationResponse {
  success: boolean;
  translation?: TranslatedRecipe;
  message?: string;
}

export interface SupportedLanguagesResponse {
  success: boolean;
  languages?: Language[];
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  constructor(private api: ApiService) {}

  translateRecipe(recipeId: string, targetLanguage: string): Observable<TranslationResponse> {
    return this.api.post<TranslationResponse>(
      '/api/translate-recipe-34676031',
      { recipeId, targetLanguage }
    );
  }

  getSupportedLanguages(): Observable<SupportedLanguagesResponse> {
    return this.api.get<SupportedLanguagesResponse>('/api/supported-languages-34676031');
  }

  getLanguageName(code: string): string {
    const languageNames: { [key: string]: string } = {
      'es': 'Spanish',
      'fr': 'French',
      'it': 'Italian',
      'de': 'German',
      'zh': 'Chinese',
      'ja': 'Japanese'
    };
    return languageNames[code] || code;
  }
}

