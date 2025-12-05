import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslationService, TranslatedRecipe, Language } from '../../core/services/translation.service';

@Component({
  selector: 'app-recipe-translation',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card mb-4 border-info">
      <div class="card-header bg-info text-white">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="mb-0">
            <i class="bi bi-translate"></i> HD Task 2: Translation
          </h5>
          <select 
            class="form-select form-select-sm" 
            style="width: auto;"
            [(ngModel)]="selectedLanguage"
            (change)="onLanguageChange()"
            [disabled]="loading">
            <option value="">Select Language</option>
            <option *ngFor="let lang of supportedLanguages" [value]="lang.code">
              {{ lang.name }}
            </option>
          </select>
        </div>
      </div>
      <div class="card-body">
        <div *ngIf="loading" class="text-center py-3">
          <div class="spinner-border spinner-border-sm text-info" role="status">
            <span class="visually-hidden">Translating...</span>
          </div>
          <p class="mt-2 mb-0 small text-muted">Translating recipe...</p>
        </div>

        <div *ngIf="error && !loading" class="alert alert-warning" role="alert">
          <small>{{ error }}</small>
        </div>

        <div *ngIf="translation && !loading && !error">
          <!-- Translation Header -->
          <div class="alert alert-info mb-3">
            <strong>Translated to {{ translation.targetLanguageName }}</strong>
            <button 
              class="btn btn-sm btn-outline-secondary float-end"
              (click)="clearTranslation()">
              Show Original
            </button>
          </div>

          <!-- Toggle View -->
          <div class="btn-group mb-3" role="group">
            <input 
              type="radio" 
              class="btn-check" 
              name="viewMode" 
              id="viewOriginal" 
              [checked]="viewMode === 'original'"
              (change)="viewMode = 'original'">
            <label class="btn btn-outline-primary" for="viewOriginal">Original</label>

            <input 
              type="radio" 
              class="btn-check" 
              name="viewMode" 
              id="viewTranslated" 
              [checked]="viewMode === 'translated'"
              (change)="viewMode = 'translated'">
            <label class="btn btn-outline-success" for="viewTranslated">Translated</label>

            <input 
              type="radio" 
              class="btn-check" 
              name="viewMode" 
              id="viewBoth" 
              [checked]="viewMode === 'both'"
              (change)="viewMode = 'both'">
            <label class="btn btn-outline-info" for="viewBoth">Both</label>
          </div>

          <!-- Translated Title -->
          <div class="mb-3">
            <h4 *ngIf="viewMode === 'translated' || viewMode === 'both'">
              {{ translation.title }}
            </h4>
            <h4 *ngIf="viewMode === 'original'">
              {{ translation.originalTitle }}
            </h4>
            <div *ngIf="viewMode === 'both'" class="text-muted small">
              Original: {{ translation.originalTitle }}
            </div>
          </div>

          <!-- Translated Ingredients -->
          <div class="card mb-3">
            <div class="card-header bg-success text-white">
              <h6 class="mb-0">Ingredients</h6>
            </div>
            <div class="card-body">
              <ul class="list-group list-group-flush">
                <li 
                  class="list-group-item" 
                  *ngFor="let ingredient of getDisplayIngredients(); let i = index">
                  <div *ngIf="viewMode === 'both'">
                    <strong>{{ translation.ingredients[i] }}</strong>
                    <div class="text-muted small">Original: {{ translation.originalIngredients[i] }}</div>
                  </div>
                  <div *ngIf="viewMode === 'translated'">
                    {{ translation.ingredients[i] }}
                  </div>
                  <div *ngIf="viewMode === 'original'">
                    {{ translation.originalIngredients[i] }}
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <!-- Translated Instructions -->
          <div class="card">
            <div class="card-header bg-primary text-white">
              <h6 class="mb-0">Instructions</h6>
            </div>
            <div class="card-body">
              <ol class="list-group list-group-numbered">
                <li 
                  class="list-group-item d-flex" 
                  *ngFor="let instruction of getDisplayInstructions(); let i = index">
                  <div class="ms-2 me-auto">
                    <div *ngIf="viewMode === 'both'">
                      <strong>{{ translation.instructions[i] }}</strong>
                      <div class="text-muted small mt-1">Original: {{ translation.originalInstructions[i] }}</div>
                    </div>
                    <div *ngIf="viewMode === 'translated'">
                      {{ translation.instructions[i] }}
                    </div>
                    <div *ngIf="viewMode === 'original'">
                      {{ translation.originalInstructions[i] }}
                    </div>
                  </div>
                </li>
              </ol>
            </div>
          </div>

          <!-- Translation Metadata -->
          <div class="text-center text-muted small mt-3">
            Translated on: {{ formatDate(translation.translatedAt) }}
          </div>
        </div>

        <div *ngIf="!translation && !loading && !error" class="text-center text-muted">
          <p class="mb-0">Select a language above to translate this recipe</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .btn-group {
      width: 100%;
    }
    .btn-check:checked + .btn {
      background-color: var(--bs-primary);
      border-color: var(--bs-primary);
      color: white;
    }
  `]
})
export class RecipeTranslation implements OnInit {
  @Input() recipeId: string = '';

  supportedLanguages: Language[] = [];
  selectedLanguage: string = '';
  translation: TranslatedRecipe | null = null;
  loading = false;
  error = '';
  viewMode: 'original' | 'translated' | 'both' = 'translated';

  constructor(private translationService: TranslationService) {}

  ngOnInit() {
    this.loadSupportedLanguages();
  }

  loadSupportedLanguages() {
    this.translationService.getSupportedLanguages().subscribe({
      next: (response) => {
        if (response.success && response.languages) {
          this.supportedLanguages = response.languages;
        }
      },
      error: (err) => {
        console.error('Error loading languages:', err);
      }
    });
  }

  onLanguageChange() {
    if (!this.selectedLanguage || !this.recipeId) {
      return;
    }

    this.loading = true;
    this.error = '';
    this.translation = null;

    this.translationService.translateRecipe(this.recipeId, this.selectedLanguage).subscribe({
      next: (response) => {
        if (response.success && response.translation) {
          this.translation = response.translation;
          this.viewMode = 'translated';
        } else {
          this.error = response.message || 'Failed to translate recipe';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to translate recipe. Please check your API key configuration.';
        this.loading = false;
        console.error('Translation error:', err);
      }
    });
  }

  clearTranslation() {
    this.translation = null;
    this.selectedLanguage = '';
    this.viewMode = 'original';
  }

  getDisplayIngredients(): string[] {
    if (!this.translation) return [];
    
    if (this.viewMode === 'original') {
      return this.translation.originalIngredients;
    } else if (this.viewMode === 'translated') {
      return this.translation.ingredients;
    } else {
      return this.translation.ingredients; // 'both' mode handled in template
    }
  }

  getDisplayInstructions(): string[] {
    if (!this.translation) return [];
    
    if (this.viewMode === 'original') {
      return this.translation.originalInstructions;
    } else if (this.viewMode === 'translated') {
      return this.translation.instructions;
    } else {
      return this.translation.instructions; // 'both' mode handled in template
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }
}

