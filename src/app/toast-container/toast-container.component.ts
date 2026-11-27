import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastMessage, ToastService } from '.././services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      aria-live="polite"
      class="fixed bottom-5 right-5 z-[70] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <div
        *ngFor="let toast of (toastService.toasts$ | async) ?? []"
        [ngClass]="toastClasses(toast)"
        class="pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-md transition-all"
      >
        <div class="flex items-start gap-2.5 min-w-0">
          <span class="mt-0.5 text-sm font-extrabold shrink-0">
            {{
              toast.type === 'success'
                ? '✓'
                : toast.type === 'error'
                  ? '!'
                  : 'i'
            }}
          </span>
          <p class="text-xs font-semibold leading-relaxed break-words">
            {{ toast.text }}
          </p>
        </div>

        <button
          type="button"
          (click)="toastService.dismiss(toast.id)"
          aria-label="Dismiss notification"
          class="text-current/60 hover:text-current text-base leading-none px-0.5 cursor-pointer shrink-0"
        >
          ×
        </button>
      </div>
    </div>
  `,
})
export class ToastContainerComponent {
  constructor(public toastService: ToastService) {}

  toastClasses(toast: ToastMessage): string {
    if (toast.type === 'success') {
      return 'bg-emerald-50/95 border-emerald-200 text-emerald-900 shadow-emerald-900/10';
    }
    if (toast.type === 'error') {
      return 'bg-orange-50/95 border-orange-200 text-orange-900 shadow-orange-900/10';
    }
    return 'bg-amber-50/95 border-amber-200 text-amber-900 shadow-amber-900/10';
  }
}
