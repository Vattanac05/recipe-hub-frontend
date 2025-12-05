import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Recipe {
  recipeId: string;
  title: string;
  ingredients: string[];
  instructions: string[];
  mealType: string;
  cuisineType: string;
  prepTime: number;
  difficulty: string;
  servings: number;
  createdDate: string;
  createdBy: string;
  chef?: string;
}

export interface RecipeCreatePayload {
  title: string;
  ingredients: string;
  instructions: string;
  mealType: string;
  cuisineType: string;
  prepTime: number;
  difficulty: string;
  servings: number;
}

export interface RecipeResponse {
  success: boolean;
  message?: string;
  recipes?: Recipe[];
  recipe?: Recipe;
}

@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  constructor(private api: ApiService) { }

  // Get all recipes
  listRecipes(): Observable<RecipeResponse> {
    return this.api.get<RecipeResponse>('/recipes-VattanacHeng-34676031');
  }

  // Get single recipe by ID
  getRecipe(recipeId: string): Observable<RecipeResponse> {
    return this.api.get<RecipeResponse>(`/recipe-${recipeId}-VattanacHeng-34676031`);
  }

  // Create new recipe
  createRecipe(payload: RecipeCreatePayload): Observable<RecipeResponse> {
    return this.api.post<RecipeResponse>('/recipe-create-VattanacHeng-34676031', payload);
  }

  // Update recipe
  updateRecipe(recipeId: string, payload: RecipeCreatePayload): Observable<RecipeResponse> {
    return this.api.put<RecipeResponse>(`/recipe-update-${recipeId}-VattanacHeng-34676031`, payload);
  }

  // Delete recipe
  deleteRecipe(recipeId: string): Observable<RecipeResponse> {
    return this.api.delete<RecipeResponse>(`/recipe-${recipeId}-VattanacHeng-34676031`);
  }
}

