import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-confirm-email',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      style="min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;"
    >
      <div style="text-align:center;max-width:420px;padding:24px;">
        <h2 *ngIf="status === 'loading'">Confirming your email...</h2>
        <h2 *ngIf="status === 'success'">Email confirmed! Taking you in...</h2>
        <div *ngIf="status === 'error'">
          <h2>Confirmation failed</h2>
          <p>{{ message }}</p>
          <button (click)="goToLogin()">Back to login</button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmEmailComponent implements OnInit {
  status: 'loading' | 'success' | 'error' = 'loading';
  message = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
  ) {}

  ngOnInit(): void {
    const email = this.route.snapshot.queryParamMap.get('email');
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!email || !token) {
      this.status = 'error';
      this.message = 'Invalid confirmation link.';
      return;
    }

  this.auth.confirmCode(email, token).subscribe({
    next: (res: any) => {
      if (res?.token) {
        localStorage.setItem('token', res.token);
      }
      this.status = 'success';
      setTimeout(() => this.router.navigate(['/dashboard']), 1500);
    },
    error: (err: any) => {
      this.status = 'error';
      this.message =
        err?.error?.message || 'Invalid or expired confirmation link.';
    },
  });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
