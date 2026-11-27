import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const DARK_MODE_STORAGE_KEY = 'plannest_dark_mode';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly darkModeSubject = new BehaviorSubject<boolean>(
    this.readInitialDarkMode(),
  );
  readonly darkMode$ = this.darkModeSubject.asObservable();

  get isDarkMode(): boolean {
    return this.darkModeSubject.value;
  }

  constructor() {
    this.applyDarkModeClass(this.isDarkMode);
  }

  setDarkMode(enabled: boolean): void {
    this.darkModeSubject.next(enabled);
    this.applyDarkModeClass(enabled);
    try {
      localStorage.setItem(DARK_MODE_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }

  toggleDarkMode(): void {
    this.setDarkMode(!this.isDarkMode);
  }

  private readInitialDarkMode(): boolean {
    try {
      const saved = localStorage.getItem(DARK_MODE_STORAGE_KEY);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch {
      // Ignore storage access errors
    }
    return false;
  }

  private applyDarkModeClass(enabled: boolean): void {
    const root = document.documentElement;
    if (enabled) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }
}
