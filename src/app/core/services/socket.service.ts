import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket | null = null;
  private isConnected = false;

  constructor(private auth: Auth) {}

  /**
   * Connect to Socket.io server
   */
  connect(): void {
    if (this.socket?.connected) {
      return;
    }

    const userId = this.auth.currentUser()?.userId || null;

    this.socket = io(environment.apiUrl, {
      withCredentials: true,
      auth: {
        sessionId: userId
      }
    });

    this.socket.on('connect', () => {
      console.log('Socket.io connected:', this.socket?.id);
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('Socket.io disconnected');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket.io connection error:', error);
      this.isConnected = false;
    });
  }

  /**
   * Disconnect from Socket.io server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  /**
   * Check if socket is connected
   */
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  /**
   * Emit an event to the server
   */
  emit(event: string, data: any): void {
    if (!this.socket || !this.isConnected) {
      this.connect();
    }
    
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  /**
   * Listen to an event from the server
   */
  on<T = any>(event: string): Observable<T> {
    return new Observable((observer) => {
      if (!this.socket) {
        this.connect();
      }

      const handler = (data: T) => {
        observer.next(data);
      };

      if (this.socket) {
        this.socket.on(event, handler);
      }

      // Cleanup function
      return () => {
        if (this.socket) {
          this.socket.off(event, handler);
        }
      };
    });
  }

  /**
   * Listen to an event once
   */
  once<T = any>(event: string): Observable<T> {
    return new Observable((observer) => {
      if (!this.socket) {
        this.connect();
      }

      const handler = (data: T) => {
        observer.next(data);
        observer.complete();
      };

      if (this.socket) {
        this.socket.once(event, handler);
      }
    });
  }

  /**
   * Get the socket instance (for advanced usage)
   */
  getSocket(): Socket | null {
    return this.socket;
  }
}

