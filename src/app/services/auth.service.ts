import { Injectable, isDevMode } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { AuthResponse, UserProfileDetails } from '../models/workspace.models';

const USER_STORAGE_KEY = 'plannest_user';

// Local: your own API. Online: same site, so no address is needed.
const API_BASE_URL = isDevMode() ? 'https://localhost:7218/api' : '/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = API_BASE_URL;
  private readonly currentUserSubject =
    new BehaviorSubject<AuthResponse | null>(this.readStoredUser());

  readonly currentUser$ = this.currentUserSubject.asObservable();

  get currentUserValue(): AuthResponse | null {
    return this.currentUserSubject.value;
  }

  get token(): string | null {
    return this.currentUserValue?.token ?? null;
  }

  get isLoggedIn(): boolean {
    return Boolean(this.token);
  }

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  getToken(): string | null {
    return this.token;
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/auth/login`, { email, password })
      .pipe(tap((res) => this.saveSession(res)));
  }

  // Does NOT log the user in: they must confirm through the email link first
  register(
    fullName: string,
    email: string,
    password: string,
  ): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/register`, {
      fullName,
      email,
      password,
    });
  }

  // Called by the confirm-email page when the user clicks the link in the mail
  confirmCode(email: string, code: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/auth/confirm-code`, { email, code })
      .pipe(tap((res) => this.saveSession(res)));
  }

  getProfileDetails(): Observable<UserProfileDetails> {
    return this.http
      .get<Record<string, unknown>>(`${this.baseUrl}/auth/profile`)
      .pipe(
        map((res) => {
          const totalTasks = Number(res['totalTasks'] ?? 0);
          const completedTasks = Number(res['completedTasks'] ?? 0);
          const safeTotal = Number.isFinite(totalTasks)
            ? Math.max(0, totalTasks)
            : 0;
          const safeCompleted = Number.isFinite(completedTasks)
            ? Math.max(0, completedTasks)
            : 0;

          const rawRate = Number(res['completionRate']);
          const computedRate =
            safeTotal > 0
              ? Math.round((safeCompleted / safeTotal) * 1000) / 10
              : 0;

          return {
            userId: Number(res['userId'] ?? this.currentUserValue?.userId ?? 0),
            fullName: String(
              res['fullName'] ?? this.currentUserValue?.fullName ?? '',
            ),
            email: String(res['email'] ?? this.currentUserValue?.email ?? ''),
            totalProjects:
              Number(res['totalProjects'] ?? res['projectsCount'] ?? 0) || 0,
            totalTasks: safeTotal,
            completedTasks: safeCompleted,
            inProgressTasks: Number(res['inProgressTasks'] ?? 0) || 0,
            overdueTasks: Number(res['overdueTasks'] ?? 0) || 0,
            completedSubtasks: Number(res['completedSubtasks'] ?? 0) || 0,
            totalSubtasks: Number(res['totalSubtasks'] ?? 0) || 0,
            completionRate: Number.isFinite(rawRate) ? rawRate : computedRate,
          } as UserProfileDetails;
        }),
      );
  }

  updateProfileName(fullName: string): Observable<AuthResponse> {
    const trimmedName = fullName.trim();
    return this.http
      .put<AuthResponse>(`${this.baseUrl}/auth/profile`, {
        fullName: trimmedName,
      })
      .pipe(
        tap((updated) => {
          const current = this.currentUserValue;
          const merged: AuthResponse = {
            token: updated.token || current?.token || '',
            userId: updated.userId ?? current?.userId ?? 0,
            fullName:
              updated.fullName || trimmedName || current?.fullName || '',
            email: updated.email || current?.email || '',
          };
          this.saveSession(merged);
        }),
      );
  }

  changePassword(
    currentPassword: string,
    newPassword: string,
  ): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${this.baseUrl}/auth/change-password`,
      {
        currentPassword,
        newPassword,
      },
    );
  }

  logout(): void {
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  private saveSession(user: AuthResponse): void {
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage errors
    }
    this.currentUserSubject.next(user);
  }

  private readStoredUser(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AuthResponse;
    } catch {
      return null;
    }
  }
}
