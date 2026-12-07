import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section
      class="relative min-h-screen overflow-hidden bg-zinc-950 flex items-center justify-center p-4 sm:p-8"
    >
      <!-- Animated Grid & Glowing Mesh Orbs -->
      <div class="absolute inset-0 bg-grid-pattern pointer-events-none"></div>
      <div
        class="orb-1 absolute -top-28 -left-24 w-[480px] h-[480px] rounded-full bg-emerald-600/30 blur-[110px] pointer-events-none"
      ></div>
      <div
        class="orb-2 absolute -bottom-32 -right-24 w-[520px] h-[520px] rounded-full bg-amber-500/20 blur-[120px] pointer-events-none"
      ></div>
      <div
        class="orb-3 absolute top-1/3 left-1/2 -translate-x-1/2 w-[360px] h-[360px] rounded-full bg-teal-600/25 blur-[100px] pointer-events-none"
      ></div>

      <!-- Floating Glassmorphic Preview Widgets -->
      <div
        class="hidden xl:block absolute top-14 left-12 w-72 glass-floating-widget rounded-2xl p-4 text-white drift-1 pointer-events-none"
      >
        <div class="flex items-center justify-between mb-2.5">
          <span
            class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-400/30"
          >
            High Priority
          </span>
          <span class="text-[11px] text-stone-400">Active Sprint</span>
        </div>
        <div class="text-sm font-semibold text-stone-100 leading-snug">
          Ship .NET 8 JWT Auth & Angular Guard
        </div>
        <div
          class="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-stone-300"
        >
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-amber-400"></span> In Progress
          </span>
          <span class="text-emerald-300 font-semibold">PlanNest API</span>
        </div>
      </div>

      <div
        class="hidden xl:block absolute bottom-16 left-20 w-72 glass-floating-widget rounded-2xl p-4 text-white drift-2 pointer-events-none"
      >
        <div class="flex items-center justify-between text-xs mb-2">
          <span class="font-semibold text-stone-200">Sprint Velocity</span>
          <span class="text-emerald-400 font-bold">+24%</span>
        </div>
        <div class="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-3">
          <div
            class="h-full w-4/5 bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full"
          ></div>
        </div>
        <div
          class="flex items-center justify-between text-[11px] text-stone-400"
        >
          <span>Projects & tasks synced</span>
          <span class="text-white font-semibold">Live API</span>
        </div>
      </div>

      <div
        class="hidden xl:block absolute top-20 right-14 w-72 glass-floating-widget rounded-2xl p-4 text-white drift-3 pointer-events-none"
      >
        <div class="flex items-center gap-2.5 mb-2.5">
          <div
            class="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center text-xs font-bold"
          >
            ✓
          </div>
          <div>
            <div class="text-xs font-bold text-stone-100">
              Milestone Reached
            </div>
            <div class="text-[11px] text-stone-400">
              SQL Server Migrations Verified
            </div>
          </div>
        </div>
        <div class="flex items-center gap-1.5 mt-2">
          <span
            class="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-stone-300"
            >EF Core 8</span
          >
          <span
            class="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-stone-300"
            >JWT Auth</span
          >
          <span
            class="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300"
            >Done</span
          >
        </div>
      </div>

      <!-- Main Auth Container -->
      <div
        class="relative z-10 w-full max-w-4xl grid md:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-white/15"
      >
        <!-- Left Showcase -->
        <div
          class="hidden md:flex md:col-span-5 bg-zinc-900/85 backdrop-blur-xl text-white p-8 flex-col justify-between border-r border-white/10"
        >
          <div class="flex items-center gap-3">
            <img
              src="plannest-logo.svg"
              alt="PlanNest logo"
              class="w-10 h-10 rounded-xl object-contain shrink-0"
            />
            <div>
              <span
                class="text-lg font-extrabold tracking-tight block leading-none"
                >PlanNest</span
              >
              <span class="text-[11px] text-emerald-300 font-medium"
                >Project & Task OS</span
              >
            </div>
          </div>

          <div class="space-y-4 my-8">
            <div
              class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-emerald-200 text-[11px] font-semibold"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Built for Focused Builders
            </div>
            <h1
              class="text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug"
            >
              Turn scattered tasks into shipped milestones.
            </h1>
            <p class="text-stone-300 text-xs lg:text-sm leading-relaxed">
              Plan projects with color-coded workspaces, track real-time
              progress across Kanban columns, and stay ahead of every deadline.
            </p>
          </div>

          <div
            class="space-y-2.5 pt-4 border-t border-white/10 text-xs text-stone-300"
          >
            <div class="flex items-center gap-2">
              <span
                class="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[10px]"
                >✓</span
              >
              <span>Instant Kanban status workflows</span>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[10px]"
                >✓</span
              >
              <span>Priority filtering & completion analytics</span>
            </div>
          </div>
        </div>

        <!-- Right Form Card -->
        <div
          class="md:col-span-7 glass-auth-card p-7 sm:p-10 flex flex-col justify-center"
        >
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center gap-2.5 md:hidden">
              <img
                src="plannest-logo.svg"
                alt="PlanNest logo"
                class="w-9 h-9 rounded-xl object-contain shrink-0"
              />
              <span class="text-lg font-extrabold tracking-tight text-stone-900"
                >PlanNest</span
              >
            </div>

            <div
              class="ml-auto inline-flex p-1 rounded-xl bg-stone-100 border border-stone-200/80 text-xs font-semibold"
            >
              <button
                type="button"
                (click)="setMode(false)"
                [ngClass]="
                  !isRegisterMode
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-500 hover:text-stone-900'
                "
                class="px-3 py-1.5 rounded-lg transition cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                (click)="setMode(true)"
                [ngClass]="
                  isRegisterMode
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-500 hover:text-stone-900'
                "
                class="px-3 py-1.5 rounded-lg transition cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </div>

          <h2 class="text-2xl font-extrabold tracking-tight text-stone-900">
            {{ isRegisterMode ? 'Create your account' : 'Welcome back' }}
          </h2>
          <p class="text-sm text-stone-500 mt-1 mb-6">
            {{
              isRegisterMode
                ? 'Start organizing projects and tasks in seconds.'
                : 'Sign in to access your projects, boards, and tasks.'
            }}
          </p>

          <form (ngSubmit)="submit()" class="space-y-4">
            <div *ngIf="isRegisterMode" class="space-y-1.5">
              <label class="block text-xs font-semibold text-stone-700"
                >Full Name</label
              >
              <input
                type="text"
                name="fullName"
                [(ngModel)]="fullName"
                required
                placeholder="Enter Your Full Name"
                class="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white/90 text-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-600 transition"
              />
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold text-stone-700"
                >Work Email</label
              >
              <input
                type="email"
                name="email"
                [(ngModel)]="email"
                required
                placeholder="Enter Your Email"
                class="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white/90 text-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-600 transition"
              />
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="block text-xs font-semibold text-stone-700"
                  >Password</label
                >
                <span class="text-[11px] text-stone-400 font-medium"
                  >Min. 6 characters</span
                >
              </div>
              <div class="relative">
                <input
                  [type]="showPassword ? 'text' : 'password'"
                  name="password"
                  [(ngModel)]="password"
                  required
                  placeholder="••••••••"
                  class="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-stone-300 bg-white/90 text-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-600 transition"
                />
                <button
                  type="button"
                  (click)="showPassword = !showPassword"
                  aria-label="Toggle password visibility"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 rounded-lg transition cursor-pointer"
                >
                  <svg
                    *ngIf="!showPassword"
                    class="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  <svg
                    *ngIf="showPassword"
                    class="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Privacy / Terms Checkbox (Registration only) -->
            <div *ngIf="isRegisterMode" class="pt-0.5">
              <label
                class="flex items-start gap-2.5 text-xs text-stone-600 leading-relaxed cursor-pointer"
              >
                <input
                  type="checkbox"
                  name="acceptedNotice"
                  [(ngModel)]="acceptedNotice"
                  required
                  class="mt-0.5 h-4 w-4 shrink-0 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500/30 cursor-pointer"
                />
                <span>
                  I understand this is a workspace app and my account data is
                  processed to manage projects and tasks, as explained in the
                  <a
                    href="#privacy"
                    (click)="openPrivacyInfo($event)"
                    class="underline underline-offset-2 text-stone-800 hover:text-emerald-700 font-medium"
                    >privacy notice</a
                  >.
                </span>
              </label>
            </div>

            <div
              *ngIf="errorMessage"
              class="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium"
            >
              {{ errorMessage }}
            </div>

            <button
              type="submit"
              [disabled]="loading"
              class="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/25 transform hover:-translate-y-0.5 transition duration-150 disabled:opacity-60 cursor-pointer"
            >
              {{
                loading
                  ? 'Connecting...'
                  : isRegisterMode
                    ? 'Create Workspace Account →'
                    : 'Sign In to PlanNest →'
              }}
            </button>

            <!-- Manual toggle so you can open the 6-digit box anytime -->
            <div class="text-center">
              <button
                type="button"
                (click)="showCodeBox = !showCodeBox"
                class="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                {{
                  showCodeBox
                    ? 'Hide verification code box'
                    : 'Have a 6-digit verification code? Enter it here'
                }}
              </button>
            </div>

            <!-- 6-Digit Verification Code Box -->
            <div
              *ngIf="showCodeBox"
              class="rounded-xl bg-emerald-50/90 border border-emerald-200/80 p-4 space-y-3 text-xs sm:text-sm text-stone-800"
            >
              <p class="leading-relaxed">
                Enter the 6-digit code sent to
                <span class="font-semibold text-stone-900">{{
                  confirmationEmailSentTo || email || 'your email'
                }}</span>
                to confirm your account:
              </p>

              <div class="flex gap-2">
                <input
                  type="text"
                  name="confirmationCode"
                  [(ngModel)]="confirmationCode"
                  maxlength="6"
                  placeholder="123456"
                  class="flex-1 px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-sm font-mono tracking-widest focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-600"
                />
                <button
                  type="button"
                  (click)="verifyCode()"
                  [disabled]="confirmingCode"
                  class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm transition disabled:opacity-60 cursor-pointer"
                >
                  {{ confirmingCode ? 'Verifying...' : 'Confirm' }}
                </button>
              </div>
            </div>
          </form>

          <p class="mt-6 text-center text-xs text-stone-500">
            {{
              isRegisterMode
                ? 'Already have an account?'
                : "Don't have an account?"
            }}
            <button
              type="button"
              (click)="setMode(!isRegisterMode)"
              class="ml-1 font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
            >
              {{ isRegisterMode ? 'Sign in' : 'Create an account' }}
            </button>
          </p>
        </div>
      </div>
    </section>
  `,
})
export class LoginComponent {
  isRegisterMode = false;
  showPassword = false;
  loading = false;
  confirmingCode = false;
  showCodeBox = false;
  acceptedNotice = false;
  errorMessage: string | null = null;
  confirmationEmailSentTo: string | null = null;

  fullName = '';
  email = '';
  password = '';
  confirmationCode = '';

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  setMode(register: boolean): void {
    this.isRegisterMode = register;
    this.errorMessage = null;
    this.confirmationEmailSentTo = null;
    this.showCodeBox = false;
    this.confirmationCode = '';
  }

  openPrivacyInfo(event: Event): void {
    event.preventDefault();
    this.errorMessage =
      'Your name and email are only used for authentication, email confirmation, and your PlanNest workspace.';
  }

  submit(): void {
    this.errorMessage = null;
    this.confirmationEmailSentTo = null;

    if (this.isRegisterMode && !this.acceptedNotice) {
      this.errorMessage =
        'Please check the privacy notice box before creating an account.';
      return;
    }

    this.loading = true;

    const targetEmail = this.email.trim();
    const request$ = this.isRegisterMode
      ? this.authService.register(this.fullName, targetEmail, this.password)
      : this.authService.login(targetEmail, this.password);

    request$.subscribe({
      next: () => {
        this.loading = false;
        if (this.isRegisterMode) {
          this.confirmationEmailSentTo = targetEmail;
          this.showCodeBox = true;
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage =
          err.error?.message ||
          'Authentication failed. Check your credentials and try again.';
      },
    });
  }

  verifyCode(): void {
    this.errorMessage = null;
    const targetEmail = (this.confirmationEmailSentTo || this.email).trim();
    const code = this.confirmationCode.trim();

    if (!targetEmail || !code) {
      this.errorMessage = 'Please enter your email and 6-digit code.';
      return;
    }

    this.confirmingCode = true;
    this.authService.confirmCode(targetEmail, code).subscribe({
      next: () => {
        this.confirmingCode = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.confirmingCode = false;
        this.errorMessage =
          err?.error?.message || 'Invalid or expired confirmation code.';
      },
    });
  }
}
