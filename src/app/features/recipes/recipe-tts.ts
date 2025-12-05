import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TTSService, TTSProgress, TTSSuccess, TTSError } from '../../core/services/tts.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-recipe-tts',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card mb-4 border-warning">
      <div class="card-header bg-warning text-dark">
        <h5 class="mb-0">
          <i class="bi bi-volume-up"></i> HD Task 3: Text-to-Speech
        </h5>
      </div>
      <div class="card-body">
        <!-- Always show this section initially -->
        <ng-container *ngIf="!loading && !audioUrl && !error">
          <div class="text-center">
          <button 
            class="btn btn-primary btn-lg" 
            (click)="generateAudio()"
            [disabled]="!recipeId">
            <i class="bi bi-play-circle"></i> Play Instructions
          </button>
          <p class="mt-2 text-muted small mb-0">
            Listen to recipe instructions hands-free while cooking
          </p>
          </div>
        </ng-container>

        <!-- Loading State -->
        <div *ngIf="loading" class="text-center py-3">
          <div class="spinner-border spinner-border-sm text-warning" role="status">
            <span class="visually-hidden">Generating audio...</span>
          </div>
          <p class="mt-2 mb-0 small text-muted">{{ progressMessage }}</p>
          <div class="progress mt-2" style="height: 6px;">
            <div 
              class="progress-bar progress-bar-striped progress-bar-animated bg-warning" 
              role="progressbar" 
              [style.width.%]="progressValue"
              [attr.aria-valuenow]="progressValue" 
              aria-valuemin="0" 
              aria-valuemax="100">
            </div>
          </div>
        </div>

        <!-- Error State -->
        <div *ngIf="error && !loading" class="alert alert-danger" role="alert">
          <strong>Error:</strong> {{ error }}
          <button 
            class="btn btn-sm btn-outline-danger float-end" 
            (click)="reset()">
            Try Again
          </button>
        </div>

        <!-- Audio Player -->
        <div *ngIf="audioUrl && !loading" class="audio-player">
          <div class="alert alert-success mb-3">
            <strong>Audio Ready!</strong> Click play to listen to recipe instructions.
          </div>

          <!-- Audio Controls -->
          <div class="audio-controls mb-3">
            <div class="d-flex align-items-center gap-2 mb-2">
              <button 
                class="btn btn-success" 
                (click)="togglePlay()"
                [disabled]="!audioElement">
                <i [class]="isPlaying ? 'bi bi-pause' : 'bi bi-play'"></i>
                {{ isPlaying ? 'Pause' : 'Play' }}
              </button>
              
              <button 
                class="btn btn-danger" 
                (click)="stop()"
                [disabled]="!audioElement || !isPlaying">
                <i class="bi bi-stop"></i> Stop
              </button>

              <button 
                class="btn btn-secondary" 
                (click)="reset()">
                <i class="bi bi-arrow-clockwise"></i> Generate New
              </button>
            </div>

            <!-- Volume Control -->
            <div class="d-flex align-items-center gap-2">
              <label class="form-label mb-0 small">Volume:</label>
              <input 
                type="range" 
                class="form-range" 
                min="0" 
                max="100" 
                [(ngModel)]="volume"
                (input)="setVolume($event)"
                style="width: 150px;">
              <span class="small text-muted">{{ volume }}%</span>
            </div>

            <!-- Progress Bar -->
            <div class="mt-2" *ngIf="audioElement">
              <div class="d-flex justify-content-between small text-muted mb-1">
                <span>{{ formatTime(currentTime) }}</span>
                <span>{{ formatTime(duration) }}</span>
              </div>
              <input 
                type="range" 
                class="form-range" 
                min="0" 
                [max]="duration" 
                [(ngModel)]="currentTime"
                (input)="seek($event)"
                style="width: 100%;">
            </div>
          </div>

          <!-- Hidden Audio Element -->
          <audio 
            #audioElement
            [src]="getFullAudioUrl()"
            (loadedmetadata)="onMetadataLoaded()"
            (timeupdate)="onTimeUpdate()"
            (ended)="onEnded()"
            (error)="onAudioError()"
            preload="auto">
            Your browser does not support the audio element.
          </audio>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .audio-player {
      animation: fadeIn 0.3s ease-in;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .audio-controls {
      background-color: #f8f9fa;
      padding: 1rem;
      border-radius: 0.375rem;
    }

    .form-range {
      cursor: pointer;
    }
  `]
})
export class RecipeTTS implements OnInit, OnDestroy {
  @Input() recipeId: string = '';
  @ViewChild('audioElement', { static: false }) audioElementRef?: ElementRef<HTMLAudioElement>;

  loading = false;
  error: string | null = null;
  audioUrl: string | null = null;
  progressMessage = 'Initializing...';
  progressValue = 0;

  // Audio player state
  audioElement: HTMLAudioElement | null = null;
  isPlaying = false;
  currentTime = 0;
  duration = 0;
  volume = 100;

  private subscriptions: Subscription[] = [];

  constructor(private ttsService: TTSService) {
    // Initialize component
  }

  ngOnInit() {
    // Subscribe to TTS events
    this.subscriptions.push(
      this.ttsService.getProgress().subscribe((progress: TTSProgress) => {
        this.progressMessage = progress.message;
        this.progressValue = progress.progress;
      })
    );

    this.subscriptions.push(
      this.ttsService.getSuccess().subscribe((success: TTSSuccess) => {
        this.loading = false;
        this.audioUrl = success.audioUrl;
        this.error = null;
        // Wait a bit for audio element to be ready
        setTimeout(() => {
          this.initializeAudio();
        }, 100);
      })
    );

    this.subscriptions.push(
      this.ttsService.getError().subscribe((error: TTSError) => {
        this.loading = false;
        this.error = error.message;
        this.audioUrl = null;
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement = null;
    }
  }

  generateAudio() {
    if (!this.recipeId) {
      this.error = 'Recipe ID is required';
      return;
    }

    this.loading = true;
    this.error = null;
    this.audioUrl = null;
    this.progressMessage = 'Requesting audio generation...';
    this.progressValue = 0;

    this.ttsService.requestTTS(this.recipeId);
  }

  initializeAudio() {
    // Get audio element from ViewChild or DOM
    if (this.audioElementRef?.nativeElement) {
      this.audioElement = this.audioElementRef.nativeElement;
      this.volume = Math.round(this.audioElement.volume * 100);
    } else {
      // Fallback: get from DOM
      const audio = document.querySelector('audio') as HTMLAudioElement;
      if (audio) {
        this.audioElement = audio;
        this.volume = Math.round(audio.volume * 100);
      }
    }
  }

  togglePlay() {
    if (!this.audioElement) {
      this.initializeAudio();
    }

    if (this.audioElement) {
      if (this.isPlaying) {
        this.audioElement.pause();
      } else {
        this.audioElement.play();
      }
    }
  }

  stop() {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.isPlaying = false;
    }
  }

  setVolume(event: Event) {
    const target = event.target as HTMLInputElement;
    const volumeValue = parseInt(target.value) / 100;
    
    if (this.audioElement) {
      this.audioElement.volume = volumeValue;
    }
    this.volume = parseInt(target.value);
  }

  seek(event: Event) {
    const target = event.target as HTMLInputElement;
    const time = parseFloat(target.value);
    
    if (this.audioElement) {
      this.audioElement.currentTime = time;
    }
    this.currentTime = time;
  }

  onMetadataLoaded() {
    if (this.audioElement) {
      this.duration = this.audioElement.duration;
    }
  }

  onTimeUpdate() {
    if (this.audioElement) {
      this.currentTime = this.audioElement.currentTime;
      this.isPlaying = !this.audioElement.paused;
    }
  }

  onEnded() {
    this.isPlaying = false;
    this.currentTime = 0;
  }

  onAudioError() {
    this.error = 'Failed to load audio file. Please try again.';
    this.audioUrl = null;
  }

  reset() {
    this.stop();
    this.audioUrl = null;
    this.error = null;
    this.loading = false;
    this.progressValue = 0;
    this.currentTime = 0;
    this.duration = 0;
  }

  getFullAudioUrl(): string {
    if (!this.audioUrl) return '';
    return this.ttsService.getAudioUrl(this.audioUrl);
  }

  formatTime(seconds: number): string {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}

