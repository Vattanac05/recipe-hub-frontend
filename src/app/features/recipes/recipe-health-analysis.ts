import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HealthAnalysis, HealthAnalysisResponse, AiHealthService } from '../../core/services/ai-health.service';

@Component({
  selector: 'app-recipe-health-analysis',
  imports: [CommonModule],
  template: `
    <div class="modal fade" [id]="modalId" tabindex="-1" [attr.aria-labelledby]="modalId + 'Label'" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title" [id]="modalId + 'Label'">
              <i class="bi bi-heart-pulse"></i> AI Health Analysis
            </h5>
            <button type="button" class="btn-close btn-close-white" (click)="closeModal()" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <!-- Loading State -->
            <div *ngIf="loading" class="text-center py-5">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="mt-3">Analyzing recipe health with AI...</p>
              <small class="text-muted">This may take a few seconds</small>
            </div>

            <!-- Error State -->
            <div *ngIf="error && !loading" class="alert alert-danger" role="alert">
              <h6 class="alert-heading">Analysis Failed</h6>
              <p>{{ error }}</p>
              <small *ngIf="error.includes('API key')">
                Please ensure your OpenAI API key is configured in the backend environment variables.
              </small>
            </div>

            <!-- Analysis Results -->
            <div *ngIf="analysis && !loading && !error">
              <!-- Health Score Card -->
              <div class="card mb-4 border-0 shadow-sm">
                <div class="card-body text-center">
                  <h3 class="mb-3">Overall Health Score</h3>
                  <div class="display-1 mb-3" [ngClass]="'text-' + healthService.getHealthScoreColor(analysis.healthScore)">
                    {{ analysis.healthScore }}/100
                  </div>
                  <span class="badge fs-5" [ngClass]="healthService.getHealthLevelBadgeClass(analysis.healthLevel)">
                    {{ analysis.healthLevel }}
                  </span>
                </div>
              </div>

              <!-- Summary -->
              <div class="card mb-4">
                <div class="card-header bg-light">
                  <h6 class="mb-0">Summary</h6>
                </div>
                <div class="card-body">
                  <p class="mb-0">{{ analysis.summary }}</p>
                </div>
              </div>

              <!-- Positive Aspects -->
              <div *ngIf="analysis.positiveAspects && analysis.positiveAspects.length > 0" class="card mb-4 border-success">
                <div class="card-header bg-success text-white">
                  <h6 class="mb-0">✅ Positive Aspects</h6>
                </div>
                <div class="card-body">
                  <ul class="mb-0">
                    <li *ngFor="let aspect of analysis.positiveAspects">{{ aspect }}</li>
                  </ul>
                </div>
              </div>

              <!-- Health Concerns -->
              <div *ngIf="analysis.concerns && analysis.concerns.length > 0" class="card mb-4 border-warning">
                <div class="card-header bg-warning">
                  <h6 class="mb-0">⚠️ Health Concerns</h6>
                </div>
                <div class="card-body">
                  <div *ngFor="let concern of analysis.concerns" class="mb-3 pb-3 border-bottom">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                      <strong>{{ concern.issue }}</strong>
                      <span class="badge" [ngClass]="healthService.getSeverityBadgeClass(concern.severity)">
                        {{ concern.severity }} Severity
                      </span>
                    </div>
                    <p class="mb-0 text-muted small">{{ concern.impact }}</p>
                  </div>
                </div>
              </div>

              <!-- Improvement Suggestions -->
              <div *ngIf="analysis.suggestions && analysis.suggestions.length > 0" class="card mb-4 border-info">
                <div class="card-header bg-info text-white">
                  <h6 class="mb-0">💡 Improvement Suggestions</h6>
                </div>
                <div class="card-body">
                  <div *ngFor="let suggestion of analysis.suggestions" class="mb-3 pb-3 border-bottom">
                    <div class="d-flex align-items-start">
                      <div class="flex-grow-1">
                        <strong class="d-block mb-1">{{ suggestion.suggestion }}</strong>
                        <p class="mb-1 text-muted small">{{ suggestion.reason }}</p>
                        <div *ngIf="suggestion.ingredientToReplace && suggestion.replacement" class="mt-2">
                          <span class="badge bg-danger me-2">{{ suggestion.ingredientToReplace }}</span>
                          <i class="bi bi-arrow-right"></i>
                          <span class="badge bg-success ms-2">{{ suggestion.replacement }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Nutritional Highlights -->
              <div class="card mb-4">
                <div class="card-header bg-secondary text-white">
                  <h6 class="mb-0">📊 Nutritional Highlights</h6>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-md-3 text-center mb-3">
                      <div class="text-muted small">Calories</div>
                      <div class="fw-bold">{{ analysis.nutritionalHighlights.calories }}</div>
                    </div>
                    <div class="col-md-3 text-center mb-3">
                      <div class="text-muted small">Protein</div>
                      <div class="fw-bold">{{ analysis.nutritionalHighlights.protein }}</div>
                    </div>
                    <div class="col-md-3 text-center mb-3">
                      <div class="text-muted small">Carbs</div>
                      <div class="fw-bold">{{ analysis.nutritionalHighlights.carbs }}</div>
                    </div>
                    <div class="col-md-3 text-center mb-3">
                      <div class="text-muted small">Fats</div>
                      <div class="fw-bold">{{ analysis.nutritionalHighlights.fats }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Analysis Timestamp -->
              <div class="text-center text-muted small">
                Analyzed on: {{ formatDate(analysis.analyzedAt) }}
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Close</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      z-index: 1055;
      width: 100%;
      height: 100%;
      overflow-x: hidden;
      overflow-y: auto;
      outline: 0;
    }
    .modal.show {
      display: block;
    }
    .modal-dialog {
      position: relative;
      width: auto;
      margin: 1.75rem auto;
      pointer-events: none;
    }
    .modal.show .modal-dialog {
      pointer-events: auto;
    }
    .modal-dialog-scrollable {
      height: calc(100% - 3.5rem);
    }
    .modal-dialog-scrollable .modal-body {
      max-height: 70vh;
      overflow-y: auto;
    }
    .display-1 {
      font-size: 4rem;
      font-weight: 700;
    }
    .card {
      border-radius: 0.5rem;
    }
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 1040;
      width: 100vw;
      height: 100vh;
      background-color: #000;
      opacity: 0.5;
    }
  `]
})
export class RecipeHealthAnalysis {
  @Input() modalId = 'healthAnalysisModal';
  @Input() recipeId: string = '';
  
  analysis: HealthAnalysis | null = null;
  loading = false;
  error = '';

  constructor(public healthService: AiHealthService) {}

  openModal() {
    // Show modal using Bootstrap classes
    const modalElement = document.getElementById(this.modalId);
    if (modalElement) {
      modalElement.classList.add('show');
      modalElement.style.display = 'block';
      modalElement.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      
      // Add backdrop
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop fade show';
      backdrop.id = 'healthAnalysisBackdrop';
      document.body.appendChild(backdrop);
      
      // Load analysis when modal opens
      if (this.recipeId && !this.analysis && !this.loading) {
        this.loadAnalysis();
      }
      
      // Close on backdrop click
      backdrop.addEventListener('click', () => this.closeModal());
      
      // Close on escape key
      document.addEventListener('keydown', this.handleEscape);
    }
  }

  closeModal() {
    const modalElement = document.getElementById(this.modalId);
    if (modalElement) {
      modalElement.classList.remove('show');
      modalElement.style.display = 'none';
      modalElement.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      
      // Remove backdrop
      const backdrop = document.getElementById('healthAnalysisBackdrop');
      if (backdrop) {
        backdrop.remove();
      }
      
      document.removeEventListener('keydown', this.handleEscape);
    }
  }

  handleEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      this.closeModal();
    }
  }

  loadAnalysis() {
    if (!this.recipeId) {
      this.error = 'Recipe ID is required';
      return;
    }

    this.loading = true;
    this.error = '';
    this.analysis = null;

    this.healthService.analyzeRecipe(this.recipeId).subscribe({
      next: (response) => {
        if (response.success && response.analysis) {
          this.analysis = response.analysis;
        } else {
          this.error = response.message || 'Failed to analyze recipe';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to connect to AI analysis service';
        this.loading = false;
        console.error('AI Health Analysis error:', err);
      }
    });
  }

  formatDate(dateString?: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  }
}

