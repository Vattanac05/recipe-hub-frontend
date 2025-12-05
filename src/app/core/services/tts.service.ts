import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { SocketService } from './socket.service';
import { Auth } from './auth';
import { environment } from '../../../environments/environment';

export interface TTSProgress {
  message: string;
  progress: number;
}

export interface TTSSuccess {
  audioUrl: string;
  recipeId: string;
  message: string;
}

export interface TTSError {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class TTSService {
  private progressSubject = new Subject<TTSProgress>();
  private successSubject = new Subject<TTSSuccess>();
  private errorSubject = new Subject<TTSError>();

  constructor(
    private socketService: SocketService,
    private auth: Auth
  ) {
    this.setupSocketListeners();
  }

  /**
   * Setup Socket.io event listeners
   */
  private setupSocketListeners(): void {
    // Ensure socket is connected
    this.socketService.connect();

    // Listen for TTS progress updates
    this.socketService.on<TTSProgress>('tts-progress').subscribe((progress) => {
      this.progressSubject.next(progress);
    });

    // Listen for TTS success
    this.socketService.on<TTSSuccess>('tts-success').subscribe((success) => {
      this.successSubject.next(success);
    });

    // Listen for TTS errors
    this.socketService.on<TTSError>('tts-error').subscribe((error) => {
      this.errorSubject.next(error);
    });
  }

  /**
   * Request text-to-speech conversion for recipe instructions
   */
  requestTTS(recipeId: string): void {
    const userId = this.auth.currentUser()?.userId;
    
    if (!userId) {
      this.errorSubject.next({ message: 'User authentication required' });
      return;
    }

    if (!this.socketService.isSocketConnected()) {
      this.socketService.connect();
    }

    // Emit TTS request
    this.socketService.emit('request-tts', {
      recipeId,
      userId
    });
  }

  /**
   * Get progress updates as Observable
   */
  getProgress(): Observable<TTSProgress> {
    return this.progressSubject.asObservable();
  }

  /**
   * Get success events as Observable
   */
  getSuccess(): Observable<TTSSuccess> {
    return this.successSubject.asObservable();
  }

  /**
   * Get error events as Observable
   */
  getError(): Observable<TTSError> {
    return this.errorSubject.asObservable();
  }

  /**
   * Get full audio URL
   */
  getAudioUrl(relativePath: string): string {
    return `${environment.apiUrl}${relativePath}`;
  }
}

