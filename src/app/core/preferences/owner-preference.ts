import { Injectable } from '@angular/core';

const STORAGE_KEY = 'playlist-manager.owner';

@Injectable({ providedIn: 'root' })
export class OwnerPreference {
  lastOwner(): string {
    try {
      return localStorage.getItem(STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  }

  remember(owner: string): void {
    try {
      localStorage.setItem(STORAGE_KEY, owner);
    } catch {
      // Storage unavailable: the preference is simply not kept.
    }
  }
}