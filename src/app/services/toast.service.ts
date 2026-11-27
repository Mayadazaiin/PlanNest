import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  text: string;
  type: ToastType;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  readonly toasts$ = this.toastsSubject.asObservable();

  show(text: string, type: ToastType = 'info', durationMs = 3200): void {
    const id = this.nextId++;
    const toast: ToastMessage = { id, text, type };
    this.toastsSubject.next([...this.toastsSubject.value, toast]);

    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }

  success(text: string, durationMs = 3000): void {
    this.show(text, 'success', durationMs);
  }

  error(text: string, durationMs = 4500): void {
    this.show(text, 'error', durationMs);
  }

  info(text: string, durationMs = 3000): void {
    this.show(text, 'info', durationMs);
  }

  dismiss(id: number): void {
    this.toastsSubject.next(
      this.toastsSubject.value.filter((t) => t.id !== id),
    );
  }

  clear(): void {
    this.toastsSubject.next([]);
  }
}
