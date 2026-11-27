import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { WorkspaceService } from '../../services/workspace.service';
import { ToastService } from '../../services/toast.service';
import { ThemeService } from '../../services/theme.service';
import {
  ProjectDto,
  SubtaskDto,
  TaskItemDto,
  TaskPriority,
  TaskStatus,
} from '../../models/workspace.models';

interface ActivityEntry {
  text: string;
  dateLabel: string;
}

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div
      [ngClass]="
        dark ? 'bg-[#070b10] text-slate-100' : 'bg-slate-50 text-slate-900'
      "
      class="min-h-screen flex flex-col lg:flex-row transition-colors duration-200"
    >
      <!-- SIDEBAR -->
      <aside
        [ngClass]="
          dark
            ? 'bg-[#0b1017] border-slate-800/80'
            : 'bg-white border-slate-200'
        "
        class="w-full lg:w-72 border-b lg:border-b-0 lg:border-r flex flex-col justify-between shrink-0"
      >
        <div>
          <div
            [ngClass]="dark ? 'border-slate-800/70' : 'border-slate-100'"
            class="p-5 border-b flex items-center gap-3"
          >
            <div
              class="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-extrabold text-sm"
            >
              P
            </div>
            <div>
              <span
                class="font-extrabold text-base tracking-tight block leading-none"
                >PlanNest</span
              >
              <span class="text-[11px] text-slate-400 font-medium"
                >Workspace</span
              >
            </div>
          </div>

          <!-- PROFILE GREETING -->
          <div class="px-4 pt-4">
            <button
              type="button"
              (click)="goToDashboard()"
              [ngClass]="
                dark
                  ? 'bg-[#101823] hover:bg-[#152030] border-slate-800/90'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
              "
              class="w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition cursor-pointer"
            >
              <div
                class="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-sm flex items-center justify-center shrink-0"
              >
                {{ userInitial }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-xs font-bold truncate">
                  Hello, {{ firstName }}
                </div>
              </div>
              <span class="text-[11px] font-semibold text-slate-400 shrink-0"
                >Board</span
              >
            </button>
          </div>

          <!-- PROJECTS LIST -->
          <div class="px-4 pt-6">
            <div class="flex items-center justify-between mb-2.5 px-1">
              <span
                class="text-[10px] font-bold uppercase tracking-widest text-slate-400"
                >Projects</span
              >
              <button
                type="button"
                (click)="goToDashboard()"
                class="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
              >
                + New
              </button>
            </div>

            <div class="space-y-1.5">
              <button
                *ngFor="let p of projects"
                type="button"
                (click)="goToProject(p.id)"
                [ngClass]="
                  p.id === projectId
                    ? dark
                      ? 'bg-emerald-950/50 text-emerald-200 border-emerald-700/60'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : dark
                      ? 'text-slate-300 hover:bg-slate-800/60 border-transparent'
                      : 'text-slate-600 hover:bg-slate-100 border-transparent'
                "
                class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-semibold border transition cursor-pointer"
              >
                <span
                  class="w-2.5 h-2.5 rounded-full shrink-0"
                  [style.background]="p.colorHex || '#f59e0b'"
                ></span>
                <span class="flex-1 truncate">{{ p.title }}</span>
                <span
                  [ngClass]="
                    dark
                      ? 'bg-[#0b1017] border-slate-700/80 text-slate-300'
                      : 'bg-white border-slate-200 text-slate-600'
                  "
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                >
                  {{ p.completedTaskCount }}/{{ p.taskCount }}
                </span>
              </button>
            </div>
          </div>
        </div>

        <!-- BOTTOM ACTIONS -->
        <div
          [ngClass]="dark ? 'border-slate-800/70' : 'border-slate-100'"
          class="p-4 border-t space-y-2"
        >
          <button
            type="button"
            (click)="toggleTheme()"
            [ngClass]="
              dark
                ? 'border-slate-800/90 bg-[#101823] hover:bg-[#152030] text-slate-200'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
            "
            class="w-full py-2.5 px-3.5 rounded-xl border font-semibold text-xs flex items-center justify-between transition cursor-pointer"
          >
            <span>⚙ Settings</span>
            <span
              class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300"
            >
              {{ dark ? 'Dark' : 'Light' }}
            </span>
          </button>

          <button
            type="button"
            (click)="authService.logout()"
            [ngClass]="
              dark
                ? 'border-slate-800/90 bg-[#101823] hover:bg-[#152030] text-slate-300'
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
            "
            class="w-full py-2.5 px-3.5 rounded-xl border font-semibold text-xs text-left transition cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </aside>

      <!-- MAIN TASK DETAIL WORKSPACE -->
      <main class="flex-1 p-5 sm:p-8 flex flex-col gap-6 overflow-x-hidden">
        <div *ngIf="isLoading" class="text-sm text-slate-400 py-10">
          Loading task details...
        </div>

        <ng-container *ngIf="!isLoading && task">
          <!-- BREADCRUMB + TITLE + TOP ACTIONS -->
          <div class="space-y-2">
            <div class="flex items-center gap-2 text-xs text-slate-400">
              <button
                type="button"
                (click)="goToProject(projectId)"
                class="hover:text-emerald-400 transition cursor-pointer"
              >
                {{ projectTitle }}
              </button>
              <span>&rsaquo;</span>
              <span class="text-slate-300 font-medium truncate">{{
                task.title
              }}</span>
            </div>

            <div
              class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <input
                type="text"
                [(ngModel)]="editTitle"
                aria-label="Task title"
                [ngClass]="
                  dark
                    ? 'text-white focus:border-slate-700'
                    : 'text-slate-900 focus:border-slate-300'
                "
                class="flex-1 min-w-0 bg-transparent border border-transparent rounded-xl px-1 py-1 text-2xl sm:text-3xl font-extrabold tracking-tight focus:outline-none"
              />

              <div class="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  (click)="deleteCurrentTask()"
                  [disabled]="isSaving || isDeleting"
                  [ngClass]="
                    dark
                      ? 'bg-[#121923] hover:bg-[#1a2433] border-slate-800 text-slate-200'
                      : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  "
                  class="px-4 py-2 rounded-xl border text-xs font-bold transition cursor-pointer disabled:opacity-50"
                >
                  {{ isDeleting ? 'Deleting...' : 'Delete' }}
                </button>
                <button
                  type="button"
                  (click)="saveChanges()"
                  [disabled]="isSaving || isDeleting"
                  class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
                >
                  {{ isSaving ? 'Saving...' : 'Save changes' }}
                </button>
              </div>
            </div>
          </div>

          <!-- TWO-COLUMN BODY -->
          <div class="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
            <!-- LEFT COLUMN (2/3): DESCRIPTION, SUBTASKS, ACTIVITY -->
            <div class="xl:col-span-2 space-y-5">
              <!-- DESCRIPTION CARD -->
              <section
                [ngClass]="
                  dark
                    ? 'bg-[#0c121b] border-slate-800/80'
                    : 'bg-white border-slate-200'
                "
                class="border rounded-2xl p-5 space-y-3"
              >
                <div
                  class="text-[10px] font-bold uppercase tracking-widest text-slate-400"
                >
                  DESCRIPTION
                </div>
                <textarea
                  rows="4"
                  [(ngModel)]="editDescription"
                  placeholder="Add more detail about this task..."
                  [ngClass]="
                    dark
                      ? 'bg-[#111925] border-slate-800/90 text-slate-100 placeholder-slate-500 focus:border-emerald-500/70'
                      : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-600'
                  "
                  class="w-full rounded-xl border p-3.5 text-xs sm:text-sm focus:outline-none transition resize-y"
                ></textarea>
              </section>

              <!-- SUBTASKS CARD -->
              <section
                [ngClass]="
                  dark
                    ? 'bg-[#0c121b] border-slate-800/80'
                    : 'bg-white border-slate-200'
                "
                class="border rounded-2xl p-5 space-y-4"
              >
                <div class="flex items-center justify-between gap-2">
                  <div
                    class="text-[10px] font-bold uppercase tracking-widest text-slate-400"
                  >
                    SUBTASKS &middot; {{ completedCount }}/{{ subtasks.length }}
                  </div>
                  <div class="text-xs font-semibold text-slate-400">
                    {{ subtaskPercent }}%
                  </div>
                </div>

                <!-- PROGRESS BAR -->
                <div
                  [ngClass]="dark ? 'bg-slate-800/90' : 'bg-slate-200'"
                  class="w-full h-1.5 rounded-full overflow-hidden"
                >
                  <div
                    class="h-full bg-emerald-400 rounded-full transition-all duration-300"
                    [style.width.%]="subtaskPercent"
                  ></div>
                </div>

                <!-- SUBTASK ROWS -->
                <div
                  [ngClass]="dark ? 'divide-slate-800/70' : 'divide-slate-100'"
                  class="divide-y"
                >
                  <div
                    *ngFor="let sub of subtasks"
                    class="py-3 flex items-center justify-between gap-3"
                  >
                    <label
                      class="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        [checked]="sub.isCompleted"
                        (change)="toggleSubtask(sub)"
                        class="w-4 h-4 rounded border-slate-600 bg-[#111925] text-emerald-500 focus:ring-0 cursor-pointer"
                      />
                      <span
                        [ngClass]="
                          sub.isCompleted
                            ? 'line-through text-slate-500'
                            : dark
                              ? 'text-slate-100'
                              : 'text-slate-800'
                        "
                        class="text-xs sm:text-sm font-medium truncate"
                      >
                        {{ sub.title }}
                      </span>
                    </label>
                    <button
                      type="button"
                      (click)="deleteSubtask(sub.id)"
                      class="text-slate-500 hover:text-rose-400 text-sm px-1.5 cursor-pointer"
                      title="Remove subtask"
                    >
                      &times;
                    </button>
                  </div>
                </div>

                <!-- ADD SUBTASK INPUT -->
                <div class="flex items-center gap-2.5 pt-1">
                  <input
                    type="text"
                    [(ngModel)]="newSubtaskTitle"
                    (keydown.enter)="$event.preventDefault(); addSubtask()"
                    placeholder="Add a subtask..."
                    [ngClass]="
                      dark
                        ? 'bg-[#111925] border-slate-800/90 text-slate-100 placeholder-slate-500 focus:border-emerald-500/70'
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-600'
                    "
                    class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none transition"
                  />
                  <button
                    type="button"
                    (click)="addSubtask()"
                    [ngClass]="
                      dark
                        ? 'bg-[#131c29] hover:bg-[#1a2638] border-slate-700/80 text-slate-200'
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                    "
                    class="px-4 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
              </section>

              <!-- ACTIVITY CARD -->
              <section
                [ngClass]="
                  dark
                    ? 'bg-[#0c121b] border-slate-800/80'
                    : 'bg-white border-slate-200'
                "
                class="border rounded-2xl p-5 space-y-4"
              >
                <div
                  class="text-[10px] font-bold uppercase tracking-widest text-slate-400"
                >
                  ACTIVITY
                </div>

                <div class="space-y-3.5">
                  <div
                    *ngFor="let item of activities"
                    class="flex items-center justify-between gap-3"
                  >
                    <div class="flex items-center gap-3 min-w-0">
                      <div
                        class="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-center shrink-0"
                      >
                        {{ userInitial }}
                      </div>
                      <span class="text-xs sm:text-sm truncate">
                        <strong class="font-bold">{{ firstName }}</strong>
                        <span class="text-slate-300 ml-1">{{ item.text }}</span>
                      </span>
                    </div>
                    <span class="text-xs text-slate-400 shrink-0">{{
                      item.dateLabel
                    }}</span>
                  </div>
                </div>
              </section>
            </div>

            <!-- RIGHT COLUMN (1/3): STATUS, PRIORITY, DUE DATE, ASSIGNEE -->
            <aside
              [ngClass]="
                dark
                  ? 'bg-[#0c121b] border-slate-800/80'
                  : 'bg-white border-slate-200'
              "
              class="border rounded-2xl p-5 space-y-5"
            >
              <!-- STATUS -->
              <div class="space-y-2">
                <label
                  class="block text-[10px] font-bold uppercase tracking-widest text-slate-400"
                  >STATUS</label
                >
                <div class="relative">
                  <select
                    [(ngModel)]="editStatus"
                    (ngModelChange)="onStatusChanged($event)"
                    [ngClass]="
                      dark
                        ? 'bg-[#111925] border-slate-800/90 text-slate-100'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    "
                    class="w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="Todo">To Do</option>
                    <option value="InProgress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
              </div>

              <!-- PRIORITY PILLS -->
              <div class="space-y-2">
                <div
                  class="text-[10px] font-bold uppercase tracking-widest text-slate-400"
                >
                  PRIORITY
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  <button
                    *ngFor="let prio of priorities"
                    type="button"
                    (click)="editPriority = prio"
                    [ngClass]="
                      editPriority === prio
                        ? prio === 'High'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/60'
                          : prio === 'Low'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/60'
                        : dark
                          ? 'bg-[#111925] border-slate-800 text-slate-400 hover:text-slate-200'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                    "
                    class="px-3.5 py-1.5 rounded-full border text-xs font-bold transition cursor-pointer"
                  >
                    {{ prio }}
                  </button>
                </div>
              </div>

              <!-- DUE DATE -->
              <div class="space-y-2">
                <label
                  class="block text-[10px] font-bold uppercase tracking-widest text-slate-400"
                  >DUE DATE</label
                >
                <input
                  type="date"
                  [(ngModel)]="editDueDate"
                  [ngClass]="
                    dark
                      ? 'bg-[#111925] border-slate-800/90 text-slate-100'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  "
                  class="w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <!-- ASSIGNEE -->
              <div class="space-y-2">
                <div
                  class="text-[10px] font-bold uppercase tracking-widest text-slate-400"
                >
                  ASSIGNEE
                </div>
                <div class="flex items-center gap-2.5 pt-0.5">
                  <div
                    class="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-center"
                  >
                    {{ userInitial }}
                  </div>
                  <span class="text-xs sm:text-sm font-semibold">{{
                    assigneeName
                  }}</span>
                </div>
              </div>
            </aside>
          </div>
        </ng-container>
      </main>
    </div>
  `,
})
export class TaskDetailComponent implements OnInit {
  projects: ProjectDto[] = [];
  projectId = 0;
  taskId = 0;
  task: TaskItemDto | null = null;
  subtasks: SubtaskDto[] = [];

  editTitle = '';
  editDescription = '';
  editStatus: TaskStatus = 'Todo';
  editPriority: TaskPriority = 'Medium';
  editDueDate = '';

  newSubtaskTitle = '';
  isLoading = true;
  isSaving = false;
  isDeleting = false;

  activities: ActivityEntry[] = [];
  readonly priorities: TaskPriority[] = ['High', 'Medium', 'Low'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public authService: AuthService,
    private workspaceService: WorkspaceService,
    private toastService: ToastService,
    private themeService: ThemeService,
  ) {}

  get dark(): boolean {
    return this.themeService.isDarkMode;
  }

  get firstName(): string {
    const full = (this.authService.currentUserValue?.fullName || '').trim();
    if (!full) return 'there';
    return full.split(/\s+/)[0];
  }

  get assigneeName(): string {
    return (
      this.authService.currentUserValue?.fullName?.trim() ||
      this.firstName ||
      'Workspace User'
    );
  }

  get userInitial(): string {
    const src = (
      this.firstName ||
      this.authService.currentUserValue?.email ||
      'U'
    ).trim();
    return src.charAt(0).toUpperCase() || 'U';
  }

  get projectTitle(): string {
    return (
      this.projects.find((p) => p.id === this.projectId)?.title || 'Project'
    );
  }

  get completedCount(): number {
    return this.subtasks.filter((s) => s.isCompleted).length;
  }

  get subtaskPercent(): number {
    if (this.subtasks.length === 0) return 0;
    return Math.round((this.completedCount / this.subtasks.length) * 100);
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.projectId = Number(params.get('projectId') || 0);
      this.taskId = Number(params.get('taskId') || 0);
      this.loadProjects();
      if (this.projectId && this.taskId) {
        this.loadTask();
      }
    });
  }

  toggleTheme(): void {
    this.themeService.toggleDarkMode();
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  goToProject(id: number): void {
    this.router.navigate(['/dashboard'], { queryParams: { projectId: id } });
  }

  private loadProjects(): void {
    this.workspaceService.getProjects().subscribe({
      next: (list) => {
        this.projects = list ?? [];
      },
      error: () => {
        // Non-blocking sidebar list
      },
    });
  }

  private loadTask(): void {
    this.isLoading = true;
    this.workspaceService.getTasks(this.projectId).subscribe({
      next: (list) => {
        const found = (list ?? []).find((t) => t.id === this.taskId) || null;
        this.isLoading = false;
        if (!found) {
          this.toastService.show('Task not found');
          this.goToProject(this.projectId);
          return;
        }
        this.task = found;
        this.subtasks = [...(found.subtasks ?? [])];
        this.editTitle = found.title;
        this.editDescription = found.description ?? '';
        this.editStatus = this.normalizeStatus(found.status);
        this.editPriority = found.priority;
        this.editDueDate = found.dueDate ? found.dueDate.slice(0, 10) : '';
        this.rebuildActivity(found);
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        this.toastService.show(
          err?.error?.message ||
            `Failed to load task (HTTP ${err.status || 0})`,
        );
      },
    });
  }

  private normalizeStatus(status: unknown): TaskStatus {
    const s = String(status ?? '')
      .toLowerCase()
      .replace(/\s+/g, '');
    if (s === 'inprogress') return 'InProgress';
    if (s === 'done' || s === 'completed') return 'Done';
    return 'Todo';
  }

  private statusLabel(status: TaskStatus): string {
    if (status === 'InProgress') return 'In Progress';
    if (status === 'Done') return 'Done';
    return 'To Do';
  }

  private formatShort(raw?: string): string {
    const d = raw ? new Date(raw) : new Date();
    const target = Number.isNaN(d.getTime()) ? new Date() : d;
    return target.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  private rebuildActivity(t: TaskItemDto): void {
    const createdLabel = this.formatShort(t.createdAt);
    this.activities = [
      {
        text: `moved this to ${this.statusLabel(this.editStatus)}`,
        dateLabel: createdLabel,
      },
      {
        text: 'created this task',
        dateLabel: createdLabel,
      },
    ];
  }

  onStatusChanged(nextStatus: TaskStatus): void {
    this.editStatus = nextStatus;
    this.activities = [
      {
        text: `moved this to ${this.statusLabel(nextStatus)}`,
        dateLabel: this.formatShort(),
      },
      ...this.activities.filter((a) => !a.text.startsWith('moved this to ')),
    ];
  }

  saveChanges(): void {
    if (!this.task) return;
    const title = this.editTitle.trim();
    if (!title) {
      this.toastService.show('Task title cannot be empty');
      return;
    }

    this.isSaving = true;
    this.workspaceService
      .updateTask(this.task.id, {
        title,
        description: this.editDescription.trim(),
        status: this.editStatus,
        priority: this.editPriority,
        dueDate: this.editDueDate || undefined,
      })
      .subscribe({
        next: (updated) => {
          this.isSaving = false;
          this.task = { ...this.task!, ...updated, title };
          this.toastService.show('Changes saved');
        },
        error: (err: HttpErrorResponse) => {
          this.isSaving = false;
          this.toastService.show(
            err?.error?.message || 'Failed to save task changes',
          );
        },
      });
  }

  deleteCurrentTask(): void {
    if (!this.task) return;
    this.isDeleting = true;
    this.workspaceService.deleteTask(this.task.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.toastService.show('Task deleted');
        this.goToProject(this.projectId);
      },
      error: (err: HttpErrorResponse) => {
        this.isDeleting = false;
        this.toastService.show(err?.error?.message || 'Failed to delete task');
      },
    });
  }

  toggleSubtask(sub: SubtaskDto): void {
    if (!this.task) return;
    const nextCompleted = !sub.isCompleted;
    this.workspaceService
      .updateSubtask(this.task.id, sub.id, {
        title: sub.title,
        isCompleted: nextCompleted,
        sortOrder: sub.sortOrder ?? 0,
      })
      .subscribe({
        next: () => {
          this.subtasks = this.subtasks.map((item) =>
            item.id === sub.id ? { ...item, isCompleted: nextCompleted } : item,
          );
        },
        error: (err: HttpErrorResponse) => {
          this.toastService.show(
            err?.error?.message || 'Failed to update subtask',
          );
        },
      });
  }

  addSubtask(): void {
    if (!this.task) return;
    const title = this.newSubtaskTitle.trim();
    if (!title) return;

    this.workspaceService
      .createSubtask(this.task.id, {
        title,
        sortOrder: this.subtasks.length,
      })
      .subscribe({
        next: (created) => {
          this.subtasks = [...this.subtasks, created];
          this.newSubtaskTitle = '';
        },
        error: (err: HttpErrorResponse) => {
          this.toastService.show(
            err?.error?.message || 'Failed to add subtask',
          );
        },
      });
  }

  deleteSubtask(subtaskId: number): void {
    if (!this.task) return;
    this.workspaceService.deleteSubtask(this.task.id, subtaskId).subscribe({
      next: () => {
        this.subtasks = this.subtasks.filter((s) => s.id !== subtaskId);
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.show(
          err?.error?.message || 'Failed to delete subtask',
        );
      },
    });
  }
}
