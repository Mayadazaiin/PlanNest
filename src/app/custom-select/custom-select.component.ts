import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '.././services/theme.service';

export interface SelectOption {
  value: string;
  label: string;
  dotClass?: string;
}

@Component({
  selector: 'app-custom-select',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative inline-block min-w-[140px]">
      <button
        type="button"
        (click)="toggleOpen($event)"
        [ngClass]="[
          size === 'sm'
            ? 'px-2.5 py-1 text-xs rounded-lg'
            : 'px-3 py-2 text-sm rounded-xl',
          isDark
            ? 'bg-stone-800 border-stone-700 text-stone-100 hover:bg-stone-700/80'
            : 'bg-white border-stone-200 text-stone-800 hover:bg-stone-50',
        ]"
        class="w-full border font-medium flex items-center justify-between gap-2 transition cursor-pointer focus:outline-none focus:border-emerald-600"
      >
        <span class="flex items-center gap-2 truncate">
          <span
            *ngIf="selectedOption?.dotClass"
            class="w-2 h-2 rounded-full shrink-0"
            [ngClass]="selectedOption!.dotClass"
          >
          </span>
          <span class="truncate">{{ selectedOption?.label || value }}</span>
        </span>
        <span class="text-[10px] opacity-70 shrink-0">{{
          isOpen ? '▲' : '▼'
        }}</span>
      </button>

      <div
        *ngIf="isOpen"
        [ngClass]="
          isDark
            ? 'bg-stone-900 border-stone-700 text-stone-100 shadow-xl'
            : 'bg-white border-stone-200 text-stone-800 shadow-lg'
        "
        class="absolute left-0 mt-1.5 w-full min-w-[165px] rounded-xl border py-1 z-40"
      >
        <button
          *ngFor="let opt of options"
          type="button"
          (click)="selectOption(opt.value)"
          [ngClass]="
            opt.value === value
              ? isDark
                ? 'bg-emerald-950/80 text-emerald-300 font-semibold'
                : 'bg-emerald-50 text-emerald-800 font-semibold'
              : isDark
                ? 'text-stone-200 hover:bg-stone-800'
                : 'text-stone-700 hover:bg-stone-100'
          "
          class="w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 transition cursor-pointer"
        >
          <span
            *ngIf="opt.dotClass"
            class="w-2 h-2 rounded-full shrink-0"
            [ngClass]="opt.dotClass"
          >
          </span>
          <span class="truncate">{{ opt.label }}</span>
        </button>
      </div>
    </div>
  `,
})
export class CustomSelectComponent {
  @Input() options: SelectOption[] = [];
  @Input() value = '';
  @Input() size: 'sm' | 'md' = 'md';
  @Input() dark?: boolean;
  @Output() valueChange = new EventEmitter<string>();

  isOpen = false;

  get isDark(): boolean {
    return this.dark ?? this.themeService.isDarkMode;
  }

  get selectedOption(): SelectOption | undefined {
    return this.options.find((o) => o.value === this.value);
  }

  constructor(
    private themeService: ThemeService,
    private hostRef: ElementRef<HTMLElement>,
  ) {}

  toggleOpen(event: MouseEvent): void {
    event.stopPropagation();
    this.isOpen = !this.isOpen;
  }

  selectOption(val: string): void {
    this.value = val;
    this.valueChange.emit(val);
    this.isOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (
      this.isOpen &&
      !this.hostRef.nativeElement.contains(event.target as Node)
    ) {
      this.isOpen = false;
    }
  }
}
