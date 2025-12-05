import { Injectable } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PwaService {
  private promptEvent: any;

  constructor(private swUpdate: SwUpdate) {
    // Listen for app updates
    this.swUpdate.versionUpdates
      .pipe(
        filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'),
        map(evt => ({
          type: 'UPDATE_AVAILABLE',
          current: evt.currentVersion,
          available: evt.latestVersion,
        }))
      )
      .subscribe(evt => {
        if (confirm('New version available. Load it?')) {
          window.location.reload();
        }
      });

    // Listen for install prompt
    window.addEventListener('beforeinstallprompt', (event: any) => {
      event.preventDefault();
      this.promptEvent = event;
    });
  }

  canInstall(): boolean {
    return !!this.promptEvent;
  }

  async install(): Promise<void> {
    if (!this.promptEvent) {
      console.log('Install prompt not available');
      return;
    }

    this.promptEvent.prompt();
    const result = await this.promptEvent.userChoice;
    
    console.log('Install prompt result:', result.outcome);
    
    if (result.outcome === 'accepted') {
      console.log('PWA installed successfully');
    }
    
    this.promptEvent = null;
  }

  checkForUpdates(): void {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.checkForUpdate().then(() => {
        console.log('Checked for updates');
      });
    }
  }
}

