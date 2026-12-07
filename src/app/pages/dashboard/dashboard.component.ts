import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { WorkspaceService } from '../../services/workspace.service';
import { ToastService } from '../../services/toast.service';
import { ThemeService } from '../../services/theme.service';
import {
  ProjectDto,
  SubtaskDto,
  TaskItemDto,
  TaskAssigneeDto,
  TaskPriority,
  TaskStatus,
  UserProfileDetails,
} from '../../models/workspace.models';
import {
  CustomSelectComponent,
  SelectOption,
} from '../../custom-select/custom-select.component';
import { Router } from '@angular/router';

interface DeleteConfirmState {
  type: 'task' | 'project';
  id: number;
  title: string;
  taskCount?: number;
  fromEditTaskModal?: boolean;
  fromEditProjectModal?: boolean;
}

interface BoardColumn {
  status: TaskStatus;
  label: string;
  dotClass: string;
  countClass: string;
  accentBarClass: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomSelectComponent],
  template: `
    <div
      [ngClass]="
        dark ? 'bg-[#070b10] text-slate-100' : 'bg-slate-50 text-slate-900'
      "
      class="min-h-screen flex flex-col lg:flex-row transition-colors duration-200"
    >
      <!-- SIDEBAR -->
      <!-- MOBILE TOP BAR -->
      <header
        [ngClass]="
          dark
            ? 'bg-[#0b1017] border-slate-800/80'
            : 'bg-white border-slate-200'
        "
        class="lg:hidden sticky top-0 z-30 border-b px-4 py-3 flex items-center justify-between transition-colors duration-200"
      >
        <div class="flex items-center gap-2.5">
          <img
            src="plannest-logo.svg"
            alt="PlanNest logo"
            class="w-8 h-8 rounded-xl object-contain shrink-0"
          />
          <div>
            <span
              class="font-extrabold text-sm tracking-tight block leading-none"
              >PlanNest</span
            >
            <span class="text-[11px] text-slate-400 font-medium"
              >Workspace</span
            >
          </div>
        </div>

        <button
          type="button"
          (click)="mobileMenuOpen = true"
          [ngClass]="
            dark
              ? 'bg-[#101823] hover:bg-[#152030] border-slate-800/90 text-slate-200'
              : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
          "
          class="px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
        >
          <span>☰</span>
          <span>Menu</span>
        </button>
      </header>

      <!-- MOBILE SLIDE-OUT BACKDROP -->
      <div
        *ngIf="mobileMenuOpen"
        (click)="mobileMenuOpen = false"
        class="fixed inset-0 z-40 bg-black/60 backdrop-blur-[1px] lg:hidden"
      ></div>

      <!-- SIDEBAR (SLIDE-OUT DRAWER ON MOBILE, FIXED COLUMN ON DESKTOP) -->
      <aside
        [ngClass]="[
          dark
            ? 'bg-[#0b1017] border-slate-800/80'
            : 'bg-white border-slate-200',
          mobileMenuOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0',
        ]"
        class="fixed lg:static inset-y-0 left-0 z-50 w-72 border-r flex flex-col justify-between shrink-0 overflow-y-auto transition-transform duration-200 ease-out"
      >
        <div>
          <!-- BRAND HEADER (LIVE API badge removed) -->
          <div
            [ngClass]="dark ? 'border-slate-800/70' : 'border-slate-100'"
            class="p-5 border-b flex items-center justify-between"
          >
            <div class="flex items-center gap-3">
              <img
                src="plannest-logo.svg"
                alt="PlanNest logo"
                class="w-9 h-9 rounded-xl object-contain shrink-0"
              />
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

            <button
              type="button"
              (click)="mobileMenuOpen = false"
              class="lg:hidden text-slate-400 hover:text-slate-200 text-sm px-2 py-1 rounded-lg cursor-pointer"
              title="Close menu"
            >
              ✕
            </button>
          </div>

          <!-- CLICKABLE PROFILE GREETING CARD -->
          <div class="px-4 pt-4">
            <button
              type="button"
              (click)="openProfileModal(); mobileMenuOpen = false"
              [ngClass]="
                dark
                  ? 'bg-[#101823] hover:bg-[#152030] border-slate-800/90'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
              "
              class="w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition cursor-pointer group"
            >
              <div
                class="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-sm flex items-center justify-center shrink-0"
              >
                {{ userInitial }}
              </div>
              <div class="min-w-0 flex-1">
                <div
                  [ngClass]="dark ? 'text-slate-100' : 'text-slate-900'"
                  class="text-xs font-bold truncate"
                >
                  Hello, {{ firstName }}
                </div>
              </div>
              <span
                [ngClass]="
                  dark
                    ? 'text-slate-400 group-hover:text-emerald-400'
                    : 'text-slate-500 group-hover:text-emerald-600'
                "
                class="text-[11px] font-semibold shrink-0 transition"
              >
                Details
              </span>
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
                (click)="openNewProjectModal(); mobileMenuOpen = false"
                class="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
              >
                + New
              </button>
            </div>

            <div class="space-y-1.5">
              <button
                *ngFor="let project of projects"
                type="button"
                (click)="selectProject(project.id); mobileMenuOpen = false"
                [ngClass]="
                  selectedProjectId === project.id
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
                  [style.background]="project.colorHex || '#f59e0b'"
                ></span>
                <span class="flex-1 truncate">{{ project.title }}</span>
                <span
                  [ngClass]="
                    dark
                      ? 'bg-[#0b1017] border-slate-700/80 text-slate-300'
                      : 'bg-white border-slate-200 text-slate-600'
                  "
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                >
                  {{ project.completedTaskCount }}/{{ project.taskCount }}
                </span>
              </button>

              <div
                *ngIf="projects.length === 0"
                class="text-xs text-slate-400 px-2 py-3"
              >
                No projects yet — create one below.
              </div>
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
            (click)="openSettingsModal(); mobileMenuOpen = false"
            [ngClass]="
              dark
                ? 'border-slate-800/90 bg-[#101823] hover:bg-[#152030] text-slate-200'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
            "
            class="w-full py-2.5 px-3.5 rounded-xl border font-semibold text-xs flex items-center justify-between transition cursor-pointer"
          >
            <span>⚙ Settings</span>
            <span
              class="text-[10px] font-bold px-2 py-0.5 rounded-md"
              [ngClass]="
                dark
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-emerald-100 text-emerald-800'
              "
            >
              {{ dark ? 'Dark' : 'Light' }}
            </span>
          </button>

          <button
            type="button"
            (click)="mobileMenuOpen = false; authService.logout()"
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

      <!-- MAIN WORKSPACE -->
      <main class="flex-1 p-5 sm:p-7 flex flex-col gap-5 overflow-x-hidden">
        <!-- PERSISTENT API ERROR BANNER -->
        <div
          *ngIf="apiErrorBanner"
          [ngClass]="
            dark
              ? 'bg-rose-950/60 border-rose-800/80 text-rose-200'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          "
          class="flex items-start justify-between gap-3 px-4 py-3 rounded-xl border"
        >
          <div class="flex items-start gap-2.5 min-w-0">
            <span
              class="w-5 h-5 rounded-full bg-rose-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5"
            >
              !
            </span>
            <div class="min-w-0">
              <div class="text-xs font-extrabold uppercase tracking-wider">
                API Error
              </div>
              <p class="text-xs font-medium mt-0.5 break-words">
                {{ apiErrorBanner }}
              </p>
            </div>
          </div>
          <button
            type="button"
            (click)="apiErrorBanner = null"
            class="text-xs font-bold px-2 py-1 rounded-lg hover:bg-rose-900/40 transition cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>

        <!-- TOP HEADER + KPI CARDS -->
        <header
          class="flex flex-col xl:flex-row xl:items-start justify-between gap-5"
        >
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2.5 flex-wrap">
              <span
                *ngIf="activeProject"
                class="w-3 h-3 rounded-full shrink-0"
                [style.background]="activeProject.colorHex || '#f59e0b'"
              ></span>
              <h1
                [ngClass]="dark ? 'text-white' : 'text-slate-900'"
                class="text-2xl sm:text-3xl font-extrabold tracking-tight"
              >
                {{ activeProject?.title || 'Select or Create a Project' }}
              </h1>
              <button
                *ngIf="activeProject"
                type="button"
                (click)="openEditProjectModal()"
                [ngClass]="
                  dark
                    ? 'border-slate-800 bg-[#101823] hover:bg-[#172232] text-slate-300'
                    : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                "
                class="px-3 py-1 rounded-lg border text-xs font-semibold transition cursor-pointer"
              >
                Edit project
              </button>
            </div>

            <p
              *ngIf="activeProject"
              [ngClass]="dark ? 'text-slate-400' : 'text-slate-500'"
              class="text-xs sm:text-sm mt-1.5"
            >
              {{ tasks.length }} tasks &middot; {{ doneCount }} completed
              &middot; {{ inProgressCount }} in progress
            </p>
            <p
              *ngIf="!activeProject"
              [ngClass]="dark ? 'text-slate-400' : 'text-slate-500'"
              class="text-xs sm:text-sm mt-1.5"
            >
              Create a project in the sidebar to start organizing tasks.
            </p>

            <!-- PROJECT PROGRESS BAR -->
            <div *ngIf="activeProject" class="mt-3.5 max-w-2xl">
              <div
                [ngClass]="dark ? 'text-slate-400' : 'text-slate-500'"
                class="flex items-center justify-between text-[11px] font-semibold mb-1.5"
              >
                <span>Project progress</span>
                <span
                  [ngClass]="dark ? 'text-slate-200' : 'text-slate-800'"
                  class="font-bold"
                  >{{ completionPercent }}%</span
                >
              </div>
              <div
                [ngClass]="dark ? 'bg-slate-800/90' : 'bg-slate-200'"
                class="w-full h-1.5 rounded-full overflow-hidden"
              >
                <div
                  class="h-full bg-emerald-400 rounded-full transition-all duration-300"
                  [style.width.%]="completionPercent"
                ></div>
              </div>
            </div>
          </div>

          <!-- 4 SUMMARY STAT CARDS -->
          <div
            *ngIf="activeProject"
            class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0"
          >
            <div
              [ngClass]="
                dark
                  ? 'bg-[#0d131c] border-slate-800/90'
                  : 'bg-white border-slate-200'
              "
              class="border rounded-xl px-4 py-2.5 min-w-[96px]"
            >
              <div
                class="text-[10px] font-bold text-slate-400 uppercase tracking-wider"
              >
                TOTAL
              </div>
              <div
                [ngClass]="dark ? 'text-sky-400' : 'text-sky-600'"
                class="text-lg font-extrabold mt-0.5"
              >
                {{ tasks.length }}
              </div>
            </div>

            <div
              [ngClass]="
                dark
                  ? 'bg-[#0d131c] border-slate-800/90'
                  : 'bg-white border-slate-200'
              "
              class="border rounded-xl px-4 py-2.5 min-w-[96px]"
            >
              <div
                class="text-[10px] font-bold text-slate-400 uppercase tracking-wider"
              >
                IN PROGRESS
              </div>
              <div
                [ngClass]="dark ? 'text-amber-400' : 'text-amber-600'"
                class="text-lg font-extrabold mt-0.5"
              >
                {{ inProgressCount }}
              </div>
            </div>

            <div
              [ngClass]="
                dark
                  ? 'bg-[#0d131c] border-slate-800/90'
                  : 'bg-white border-slate-200'
              "
              class="border rounded-xl px-4 py-2.5 min-w-[96px]"
            >
              <div
                class="text-[10px] font-bold text-slate-400 uppercase tracking-wider"
              >
                OVERDUE
              </div>
              <div
                [ngClass]="dark ? 'text-rose-400' : 'text-rose-600'"
                class="text-lg font-extrabold mt-0.5"
              >
                {{ overdueCount }}
              </div>
            </div>

            <div
              [ngClass]="
                dark
                  ? 'bg-[#0d131c] border-slate-800/90'
                  : 'bg-white border-slate-200'
              "
              class="border rounded-xl px-4 py-2.5 min-w-[96px]"
            >
              <div
                class="text-[10px] font-bold text-slate-400 uppercase tracking-wider"
              >
                DONE
              </div>
              <div
                [ngClass]="dark ? 'text-emerald-400' : 'text-emerald-600'"
                class="text-lg font-extrabold mt-0.5"
              >
                {{ doneCount }}
              </div>
            </div>
          </div>
        </header>

        <ng-container *ngIf="activeProject">
          <!-- TASK COMPOSER BAR -->
          <form
            (ngSubmit)="addTask()"
            [ngClass]="
              dark
                ? 'bg-[#0d131c] border-slate-800/90'
                : 'bg-white border-slate-200'
            "
            class="border rounded-2xl p-3 flex flex-col md:flex-row gap-2.5 items-stretch md:items-center"
          >
            <input
              type="text"
              name="newTaskTitle"
              [(ngModel)]="newTaskTitle"
              required
              placeholder="Add a new task to this project..."
              [ngClass]="
                dark
                  ? 'border-slate-800 bg-[#121a26] text-slate-100 placeholder-slate-500 focus:border-emerald-500'
                  : 'border-slate-200 bg-slate-50 text-slate-900 focus:border-emerald-600'
              "
              class="flex-1 px-3.5 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none transition"
            />

            <app-custom-select
              [options]="assigneeOptions"
              [value]="newTaskAssigneeId"
              (valueChange)="onNewTaskAssigneeChange($event)"
            >
            </app-custom-select>

            <app-custom-select
              [options]="priorityOptions"
              [value]="newTaskPriority"
              (valueChange)="onNewTaskPriorityChange($event)"
            >
            </app-custom-select>

            <input
              type="date"
              name="newTaskDueDate"
              [(ngModel)]="newTaskDueDate"
              [ngClass]="
                dark
                  ? 'border-slate-800 bg-[#121a26] text-slate-300'
                  : 'border-slate-200 bg-white text-slate-700'
              "
              class="px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-emerald-500"
            />

            <button
              type="submit"
              class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm transition cursor-pointer shrink-0"
            >
              + Add task
            </button>
          </form>

          <!-- FILTER, SORT, SEARCH & BOARD/LIST TOGGLE -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span
                [ngClass]="dark ? 'text-slate-400' : 'text-slate-500'"
                class="text-xs font-medium mr-1"
                >Filter</span
              >
              <button
                *ngFor="let pill of filterOptions"
                type="button"
                (click)="priorityFilter = pill.value"
                [ngClass]="
                  priorityFilter === pill.value
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-bold'
                    : dark
                      ? 'bg-[#0d131c] border-slate-800/90 text-slate-300 hover:bg-[#141d2b]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                "
                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer"
              >
                <span
                  *ngIf="pill.dotClass"
                  class="w-1.5 h-1.5 rounded-full"
                  [ngClass]="pill.dotClass"
                ></span>
                {{ pill.label }}
              </button>

              <button
                type="button"
                (click)="overdueOnly = !overdueOnly"
                [ngClass]="
                  overdueOnly
                    ? 'bg-rose-500 text-white border-rose-500 font-bold'
                    : dark
                      ? 'bg-[#0d131c] border-slate-800/90 text-slate-300 hover:bg-[#141d2b]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                "
                class="px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer"
              >
                Overdue only
              </button>
              <button
                type="button"
                (click)="assignedToMeOnly = !assignedToMeOnly"
                [ngClass]="
                  assignedToMeOnly
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-bold'
                    : dark
                      ? 'bg-[#0d131c] border-slate-800/90 text-slate-300 hover:bg-[#141d2b]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                "
                class="px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer"
              >
                Assigned to me
              </button>
            </div>

            <div class="flex items-center gap-2 flex-wrap">
              <app-custom-select
                [options]="sortOptions"
                [value]="sortBy"
                (valueChange)="onSortChange($event)"
              >
              </app-custom-select>

              <input
                type="search"
                [(ngModel)]="searchTerm"
                placeholder="Search tasks..."
                [ngClass]="
                  dark
                    ? 'border-slate-800 bg-[#0d131c] text-slate-100 placeholder-slate-500'
                    : 'border-slate-200 bg-white text-slate-900'
                "
                class="w-40 sm:w-52 px-3 py-1.5 rounded-xl border text-xs focus:outline-none focus:border-emerald-500"
              />

              <div
                [ngClass]="
                  dark
                    ? 'bg-[#0d131c] border-slate-800/90'
                    : 'bg-slate-200/80 border-slate-200'
                "
                class="inline-flex p-0.5 rounded-xl border text-xs font-semibold"
              >
                <button
                  type="button"
                  (click)="viewMode = 'board'"
                  [ngClass]="
                    viewMode === 'board'
                      ? dark
                        ? 'bg-[#1a2433] text-white'
                        : 'bg-white text-slate-900'
                      : 'text-slate-400'
                  "
                  class="px-3 py-1 rounded-lg transition cursor-pointer"
                >
                  Board
                </button>
                <button
                  type="button"
                  (click)="viewMode = 'list'"
                  [ngClass]="
                    viewMode === 'list'
                      ? dark
                        ? 'bg-[#1a2433] text-white'
                        : 'bg-white text-slate-900'
                      : 'text-slate-400'
                  "
                  class="px-3 py-1 rounded-lg transition cursor-pointer"
                >
                  List
                </button>
              </div>
            </div>
          </div>

          <!-- KANBAN BOARD VIEW -->
          <div
            *ngIf="viewMode === 'board'"
            class="grid grid-cols-1 md:grid-cols-3 gap-4 items-start"
          >
            <div
              *ngFor="let col of columns"
              (dragover)="onDragOver($event, col.status)"
              (dragleave)="onDragLeave()"
              (drop)="onDrop($event, col.status)"
              [ngClass]="
                dragOverColumn === col.status
                  ? 'ring-2 ring-emerald-500 bg-emerald-950/20 border-emerald-600/70'
                  : col.status === 'Done' &&
                      getTasksForColumn(col.status).length === 0 &&
                      dark
                    ? 'bg-[#091512] border-emerald-900/50'
                    : dark
                      ? 'bg-[#0c121b] border-slate-800/80'
                      : 'bg-slate-100 border-slate-200'
              "
              class="border rounded-2xl p-4 space-y-3 transition"
            >
              <!-- COLUMN HEADER -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span
                    class="w-2 h-2 rounded-full"
                    [ngClass]="col.dotClass"
                  ></span>
                  <h3
                    [ngClass]="dark ? 'text-slate-100' : 'text-slate-800'"
                    class="font-bold text-xs sm:text-sm"
                  >
                    {{ col.label }}
                  </h3>
                </div>
                <span
                  [ngClass]="
                    dark
                      ? 'bg-[#131c29] border-slate-800 text-slate-300'
                      : 'bg-white border-slate-200 text-slate-600'
                  "
                  class="px-2 py-0.5 rounded-full border text-[11px] font-bold"
                >
                  {{ getTasksForColumn(col.status).length }}
                </span>
              </div>

              <!-- EMPTY DONE COLUMN DROPZONE -->
              <div
                *ngIf="
                  col.status === 'Done' &&
                  getTasksForColumn(col.status).length === 0
                "
                [ngClass]="
                  dark
                    ? 'border-emerald-800/50 text-slate-400'
                    : 'border-emerald-300 text-slate-500'
                "
                class="border border-dashed rounded-xl py-10 px-4 text-center flex flex-col items-center justify-center gap-2"
              >
                <div
                  class="w-7 h-7 rounded-full border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-xs font-bold"
                >
                  ✓
                </div>
                <div
                  [ngClass]="dark ? 'text-slate-200' : 'text-slate-700'"
                  class="text-xs font-bold"
                >
                  Drop tasks here
                </div>
                <div class="text-[11px] text-slate-400">
                  Drag a card over when it's finished
                </div>
              </div>

              <!-- EMPTY TODO / IN PROGRESS -->
              <div
                *ngIf="
                  col.status !== 'Done' &&
                  getTasksForColumn(col.status).length === 0
                "
                class="rounded-xl py-8 px-3 text-center text-xs text-slate-400"
              >
                No tasks in {{ col.label }}
              </div>

              <!-- TASK CARDS -->
              <div class="space-y-3">
                <div
                  *ngFor="let task of getTasksForColumn(col.status)"
                  draggable="true"
                  (dragstart)="onDragStart(task.id)"
                  [ngClass]="
                    dark
                      ? 'bg-[#101823] border-slate-800/90 hover:border-slate-700'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  "
                  class="relative overflow-hidden border rounded-xl p-3.5 transition space-y-2.5 cursor-grab active:cursor-grabbing"
                >
                  <!-- LEFT COLOR ACCENT STRIPE -->
                  <span
                    class="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r"
                    [ngClass]="col.accentBarClass"
                  ></span>

                  <div class="flex items-center justify-between gap-2 pl-1.5">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span
                        [ngClass]="priorityBadgeClass(task.priority)"
                        class="px-2 py-0.5 rounded-md text-[10px] font-bold border"
                      >
                        {{ task.priority }}
                      </span>
                      <span
                        *ngIf="isTaskOverdue(task)"
                        class="px-2 py-0.5 rounded-md text-[10px] font-bold border bg-rose-500/15 text-rose-300 border-rose-500/30"
                      >
                        Overdue
                      </span>
                    </div>

                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        (click)="openEditTaskModal(task)"
                        [ngClass]="
                          dark
                            ? 'text-slate-400 hover:text-emerald-400'
                            : 'text-slate-400 hover:text-emerald-600'
                        "
                        class="text-xs px-1 cursor-pointer"
                        title="Edit task"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        (click)="promptDeleteTask(task)"
                        class="text-slate-400 hover:text-rose-400 text-sm leading-none px-1 cursor-pointer"
                        title="Delete task"
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  <div
                    (click)="openEditTaskModal(task)"
                    [ngClass]="
                      dark
                        ? 'text-white hover:text-emerald-400'
                        : 'text-slate-900 hover:text-emerald-600'
                    "
                    class="pl-1.5 text-sm font-bold leading-snug cursor-pointer"
                  >
                    {{ task.title }}
                  </div>

                  <!-- DATES ROW -->
                  <div
                    class="pl-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-400"
                  >
                    <span>
                      {{
                        task.dueDate
                          ? formatShortDate(task.dueDate)
                          : 'No due date'
                      }}
                    </span>
                    <span *ngIf="task.createdAt">
                      Created {{ formatShortDate(task.createdAt) }}
                    </span>
                  </div>

                  <!-- ASSIGNEE BADGE -->
                  <div class="pl-1.5 flex items-center gap-1.5 text-[11px]">
                    <span
                      *ngIf="task.assignedTo; else unassignedCardTpl"
                      [ngClass]="
                        dark
                          ? 'bg-emerald-950/50 border-emerald-800/60 text-emerald-300'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      "
                      class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-semibold truncate max-w-[190px]"
                    >
                      <span
                        class="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-extrabold flex items-center justify-center shrink-0"
                      >
                        {{ getInitials(task.assignedTo.fullName) }}
                      </span>
                      <span class="truncate">{{
                        task.assignedTo.fullName
                      }}</span>
                    </span>
                    <ng-template #unassignedCardTpl>
                      <span class="text-slate-500 italic">Unassigned</span>
                    </ng-template>
                  </div>

                  <!-- SUBTASKS SUMMARY & EXPANDABLE CHECKLIST -->
                  <div class="pl-1.5 pt-1 space-y-1.5">
                    <div
                      (click)="toggleCardSubtasks(task.id, $event)"
                      class="flex items-center justify-between text-[11px] text-slate-400 cursor-pointer select-none"
                    >
                      <div
                        class="flex-1 h-1 rounded-full bg-slate-800 mr-2.5 overflow-hidden"
                      >
                        <div
                          class="h-full bg-emerald-400 transition-all duration-200"
                          [style.width.%]="subtaskProgressPercent(task)"
                        ></div>
                      </div>
                      <span class="font-medium shrink-0">
                        Subtasks {{ completedSubtaskCount(task) }}/{{
                          task.subtasks?.length ?? 0
                        }}
                      </span>
                    </div>

                    <div
                      *ngIf="expandedCardTaskId === task.id"
                      (click)="$event.stopPropagation()"
                      [ngClass]="
                        dark
                          ? 'bg-[#0a0f16] border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      "
                      class="p-2 rounded-lg border space-y-1.5 mt-1.5"
                    >
                      <div
                        *ngFor="let sub of task.subtasks ?? []"
                        class="flex items-center justify-between gap-1.5 text-xs"
                      >
                        <label
                          class="flex items-center gap-1.5 flex-1 min-w-0 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            [checked]="sub.isCompleted"
                            (change)="toggleCardSubtask(task, sub)"
                            class="rounded border-slate-600 text-emerald-500 cursor-pointer"
                          />
                          <span
                            [ngClass]="
                              sub.isCompleted
                                ? 'line-through text-slate-500'
                                : dark
                                  ? 'text-slate-200'
                                  : 'text-slate-700'
                            "
                            class="truncate"
                          >
                            {{ sub.title }}
                          </span>
                        </label>
                        <button
                          type="button"
                          (click)="removeCardSubtask(task, sub.id)"
                          class="text-slate-400 hover:text-rose-400 text-xs px-1 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>

                      <div class="flex items-center gap-1 pt-1">
                        <input
                          type="text"
                          [(ngModel)]="inlineSubtaskDrafts[task.id]"
                          (keydown.enter)="
                            $event.preventDefault(); addInlineSubtask(task)
                          "
                          placeholder="Add subtask..."
                          [ngClass]="
                            dark
                              ? 'bg-[#101823] border-slate-800 text-slate-100 placeholder-slate-500'
                              : 'bg-white border-slate-200 text-slate-900'
                          "
                          class="flex-1 min-w-0 px-2 py-1 rounded border text-[11px] focus:outline-none focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          (click)="addInlineSubtask(task)"
                          class="px-2 py-1 rounded bg-emerald-500 text-slate-950 font-bold text-[11px] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- LIST VIEW -->
          <div
            *ngIf="viewMode === 'list'"
            [ngClass]="
              dark
                ? 'bg-[#0d131c] border-slate-800/90'
                : 'bg-white border-slate-200'
            "
            class="border rounded-2xl divide-y divide-slate-800/60 overflow-hidden"
          >
            <div
              *ngFor="let task of filteredTasks"
              class="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div class="space-y-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span
                    [ngClass]="priorityBadgeClass(task.priority)"
                    class="px-2 py-0.5 rounded-md text-[10px] font-bold border"
                  >
                    {{ task.priority }}
                  </span>
                  <span class="text-sm font-bold truncate">{{
                    task.title
                  }}</span>
                  <span
                    *ngIf="isTaskOverdue(task)"
                    class="px-2 py-0.5 rounded-md text-[10px] font-bold border bg-rose-500/15 text-rose-300 border-rose-500/30"
                  >
                    Overdue
                  </span>
                </div>
                <div class="text-[11px] text-slate-400">
                  {{ task.status }} &middot;
                  {{
                    task.dueDate ? formatShortDate(task.dueDate) : 'No due date'
                  }}
                  &middot; Assignee:
                  {{ task.assignedTo?.fullName || 'Unassigned' }}
                  &middot; Subtasks {{ completedSubtaskCount(task) }}/{{
                    task.subtasks?.length ?? 0
                  }}
                </div>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  (click)="openEditTaskModal(task)"
                  class="px-2.5 py-1 rounded-lg border border-slate-700 text-xs font-semibold hover:border-emerald-500 cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  (click)="promptDeleteTask(task)"
                  class="px-2.5 py-1 rounded-lg border border-slate-700 text-xs font-semibold text-rose-400 hover:border-rose-500 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>

            <div
              *ngIf="filteredTasks.length === 0"
              class="p-6 text-center text-xs text-slate-400"
            >
              No matching tasks found.
            </div>
          </div>
        </ng-container>
      </main>
    </div>
    <!-- PROFILE & ACCOUNT DETAILS MODAL -->
    <div
      *ngIf="isProfileModalOpen"
      (click)="closeProfileModal()"
      class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
    >
      <div
        (click)="$event.stopPropagation()"
        [ngClass]="
          dark
            ? 'bg-[#0e1520] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        "
        class="w-full max-w-lg max-h-[90vh] overflow-y-auto border rounded-2xl p-6 space-y-5 shadow-2xl"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-lg font-extrabold">
              Profile &amp; Account Details
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Account identity, workspace statistics, and security settings
            </p>
          </div>
          <button
            type="button"
            (click)="closeProfileModal()"
            class="text-slate-400 hover:text-white text-xl leading-none px-1 cursor-pointer"
          >
            &times;
          </button>
        </div>

        <!-- USER IDENTITY CARD -->
        <div
          [ngClass]="
            dark
              ? 'bg-[#131d2c] border-slate-800'
              : 'bg-slate-50 border-slate-200'
          "
          class="border rounded-xl p-3.5 flex items-center gap-3.5"
        >
          <div
            class="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-extrabold text-base flex items-center justify-center shrink-0"
          >
            {{ modalUserInitial }}
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <strong class="text-sm font-bold truncate">
                {{
                  editDisplayName ||
                    profileDetails?.fullName ||
                    'Workspace User'
                }}
              </strong>
              <span
                class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              >
                Workspace Member
              </span>
            </div>
            <div class="text-xs text-slate-400 truncate mt-0.5">
              {{ profileDetails?.email || authService.currentUserValue?.email }}
            </div>
            <div class="text-[11px] text-slate-400 mt-1">
              User ID: <strong>#{{ profileDetails?.userId ?? 0 }}</strong>
              &middot; Theme:
              <strong class="text-emerald-400">{{
                dark ? 'Dark Mode' : 'Light Mode'
              }}</strong>
            </div>
          </div>
        </div>

        <!-- WORKSPACE STATS GRID (NaN-SAFE) -->
        <div>
          <div
            class="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2"
          >
            Workspace &amp; Task Details
          </div>
          <div class="grid grid-cols-3 gap-2.5">
            <div
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              "
              class="border rounded-xl p-3"
            >
              <div class="text-[10px] font-bold text-slate-400 uppercase">
                Projects
              </div>
              <div class="text-base font-extrabold mt-0.5">
                {{
                  safeNumber(
                    profileDetails?.projectsCount ??
                      profileDetails?.totalProjects
                  )
                }}
              </div>
            </div>

            <div
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              "
              class="border rounded-xl p-3"
            >
              <div class="text-[10px] font-bold text-slate-400 uppercase">
                Total Tasks
              </div>
              <div class="text-base font-extrabold mt-0.5">
                {{ safeNumber(profileDetails?.totalTasks) }}
              </div>
            </div>

            <div
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              "
              class="border rounded-xl p-3"
            >
              <div class="text-[10px] font-bold text-slate-400 uppercase">
                Completed
              </div>
              <div class="text-base font-extrabold text-emerald-400 mt-0.5">
                {{ safeNumber(profileDetails?.completedTasks) }}
              </div>
            </div>

            <div
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              "
              class="border rounded-xl p-3"
            >
              <div class="text-[10px] font-bold text-slate-400 uppercase">
                In Progress
              </div>
              <div class="text-base font-extrabold text-amber-400 mt-0.5">
                {{ safeNumber(profileDetails?.inProgressTasks) }}
              </div>
            </div>

            <div
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              "
              class="border rounded-xl p-3"
            >
              <div class="text-[10px] font-bold text-slate-400 uppercase">
                Overdue
              </div>
              <div class="text-base font-extrabold text-rose-400 mt-0.5">
                {{ safeNumber(profileDetails?.overdueTasks) }}
              </div>
            </div>

            <div
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              "
              class="border rounded-xl p-3"
            >
              <div class="text-[10px] font-bold text-slate-400 uppercase">
                Subtasks Done
              </div>
              <div class="text-base font-extrabold mt-0.5">
                {{ safeNumber(profileDetails?.completedSubtasks) }} /
                {{ safeNumber(profileDetails?.totalSubtasks) }}
              </div>
            </div>
          </div>

          <div
            [ngClass]="
              dark
                ? 'bg-[#121a26] border-slate-800'
                : 'bg-slate-50 border-slate-200'
            "
            class="border rounded-xl p-3 mt-2.5"
          >
            <div
              class="flex items-center justify-between text-xs font-semibold mb-1.5"
            >
              <span>Overall Completion Rate</span>
              <span class="text-emerald-400 font-bold"
                >{{ profileCompletionRate }}%</span
              >
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                class="h-full bg-emerald-400 transition-all duration-300"
                [style.width.%]="profileCompletionRate"
              ></div>
            </div>
          </div>
        </div>

        <!-- DISPLAY NAME UPDATE -->
        <div class="space-y-2 border-t border-slate-800/80 pt-4">
          <label class="block text-xs font-bold">Display Name</label>
          <div class="flex gap-2">
            <input
              type="text"
              [(ngModel)]="editDisplayName"
              placeholder="Your display name"
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              "
              class="flex-1 px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              (click)="saveDisplayName()"
              [disabled]="isSavingName"
              class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {{ isSavingName ? 'Saving...' : 'Save Details' }}
            </button>
          </div>
          <p *ngIf="profileFeedback" class="text-xs text-emerald-400">
            {{ profileFeedback }}
          </p>
          <p *ngIf="profileError" class="text-xs text-rose-400">
            {{ profileError }}
          </p>
        </div>

        <!-- CHANGE PASSWORD -->
        <div class="space-y-2 border-t border-slate-800/80 pt-4">
          <div class="text-xs font-bold">Change Password</div>
          <input
            type="password"
            [(ngModel)]="currentPassword"
            placeholder="Current password"
            [ngClass]="
              dark
                ? 'bg-[#121a26] border-slate-800 text-white'
                : 'bg-slate-50 border-slate-200 text-slate-900'
            "
            class="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-emerald-500"
          />
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="password"
              [(ngModel)]="newPassword"
              placeholder="New password (min. 6 chars)"
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              "
              class="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-emerald-500"
            />
            <input
              type="password"
              [(ngModel)]="confirmNewPassword"
              placeholder="Confirm new password"
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              "
              class="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div class="flex justify-end pt-1">
            <button
              type="button"
              (click)="submitPasswordChange()"
              [disabled]="isChangingPassword"
              class="px-4 py-2 rounded-xl border border-slate-700 bg-[#131d2c] hover:bg-[#19263a] text-xs font-bold transition cursor-pointer disabled:opacity-50"
            >
              {{ isChangingPassword ? 'Updating...' : 'Update Password' }}
            </button>
          </div>
          <p *ngIf="passwordFeedback" class="text-xs text-emerald-400">
            {{ passwordFeedback }}
          </p>
          <p *ngIf="passwordError" class="text-xs text-rose-400">
            {{ passwordError }}
          </p>
        </div>

        <div
          class="flex items-center justify-between border-t border-slate-800/80 pt-4"
        >
          <button
            type="button"
            (click)="closeProfileModal(); authService.logout()"
            class="px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs font-bold hover:bg-rose-500/20 cursor-pointer"
          >
            Sign out
          </button>
          <button
            type="button"
            (click)="closeProfileModal()"
            class="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- PROJECT CREATE / EDIT MODAL -->
    <div
      *ngIf="isProjectModalOpen"
      (click)="closeProjectModal()"
      (keydown.escape)="closeProjectModal()"
      class="fixed inset-0 z-50 bg-black/75 backdrop-blur-2xs flex items-center justify-center p-4"
    >
      <div
        (click)="$event.stopPropagation()"
        (keydown.enter)="onProjectModalEnter($event)"
        [ngClass]="
          dark
            ? 'bg-[#0c121b] border-slate-800/90 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        "
        class="w-full max-w-md border rounded-2xl p-6 space-y-4 shadow-2xl"
      >
        <!-- HEADER -->
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-sm font-bold shrink-0"
            >
              📁
            </div>
            <div>
              <h2 class="text-base font-extrabold tracking-tight leading-snug">
                {{ editingProjectId ? 'Edit project' : 'New project' }}
              </h2>
              <p class="text-[11px] text-slate-400">
                Organize your tasks in one place.
              </p>
            </div>
          </div>
          <button
            type="button"
            (click)="closeProjectModal()"
            class="text-slate-400 hover:text-slate-200 text-lg leading-none px-1.5 py-0.5 rounded-lg transition cursor-pointer"
            title="Close"
          >
            &times;
          </button>
        </div>

        <!-- LIVE PREVIEW BANNER -->
        <div
          [ngClass]="
            dark
              ? 'bg-[#0b1f1a] border-emerald-800/50'
              : 'bg-emerald-50/70 border-emerald-200'
          "
          class="border rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <span
              class="w-2.5 h-2.5 rounded-full shrink-0"
              [style.background]="projectFormColor"
            ></span>
            <span class="text-xs font-bold truncate">
              {{ projectFormTitle.trim() || 'Flutter App' }}
            </span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span
              class="text-[10px] font-bold uppercase tracking-wider text-emerald-400/80"
              >PREVIEW</span
            >
            <span
              [ngClass]="
                dark
                  ? 'bg-[#102922] border-emerald-700/60 text-emerald-200'
                  : 'bg-white border-emerald-200 text-emerald-800'
              "
              class="px-2 py-0.5 rounded-full border text-[10px] font-bold"
            >
              {{ previewCompletedCount }}/{{ previewTaskCount }}
            </span>
          </div>
        </div>

        <!-- PROJECT NAME -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <label class="font-semibold text-slate-200">
              Project name <span class="text-rose-400">*</span>
            </label>
            <span class="text-[11px] text-slate-400 font-mono">
              {{ projectFormTitle.length }} / 40
            </span>
          </div>
          <input
            type="text"
            maxlength="40"
            [(ngModel)]="projectFormTitle"
            placeholder="Flutter App"
            [ngClass]="
              dark
                ? 'bg-[#111925] border-emerald-500/70 text-white placeholder-slate-500 focus:border-emerald-400'
                : 'bg-slate-50 border-emerald-500 text-slate-900 focus:border-emerald-600'
            "
            class="w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none transition"
          />
        </div>

        <!-- DESCRIPTION -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <label class="font-semibold text-slate-200">
              Description
              <span class="text-slate-400 font-normal">(optional)</span>
            </label>
            <span class="text-[11px] text-slate-400 font-mono">
              {{ projectFormDescription.length }} / 200
            </span>
          </div>
          <textarea
            rows="3"
            maxlength="200"
            [(ngModel)]="projectFormDescription"
            placeholder="What is this project about? Goals, links, notes..."
            [ngClass]="
              dark
                ? 'bg-[#111925] border-slate-800/90 text-white placeholder-slate-500 focus:border-emerald-500'
                : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-600'
            "
            class="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none transition resize-none"
          ></textarea>
        </div>

        <!-- ACCENT COLOR SWATCHES + HEX CHIP -->
        <div class="space-y-2">
          <div class="text-xs font-semibold text-slate-200">Accent color</div>
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2">
              <button
                *ngFor="let swatch of accentSwatches"
                type="button"
                (click)="projectFormColor = swatch"
                [style.background]="swatch"
                [ngClass]="
                  projectFormColor.toLowerCase() === swatch.toLowerCase()
                    ? 'ring-2 ring-offset-2 ring-offset-[#0c121b] ring-emerald-400 scale-105'
                    : 'opacity-90 hover:opacity-100'
                "
                class="w-7 h-7 rounded-full flex items-center justify-center text-slate-950 text-xs font-extrabold transition cursor-pointer"
                [title]="swatch"
              >
                <span
                  *ngIf="
                    projectFormColor.toLowerCase() === swatch.toLowerCase()
                  "
                  >✓</span
                >
              </button>
            </div>

            <label
              [ngClass]="
                dark
                  ? 'bg-[#111925] border-slate-800 text-slate-300'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              "
              class="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono cursor-pointer"
            >
              <span
                class="w-3.5 h-3.5 rounded-sm shrink-0"
                [style.background]="projectFormColor"
              ></span>
              <span>{{ projectFormColor }}</span>
              <input
                type="color"
                [(ngModel)]="projectFormColor"
                class="sr-only"
              />
            </label>
          </div>
        </div>

        <!-- FOOTER -->
        <div
          class="flex items-center justify-between border-t border-slate-800/80 pt-4 gap-2"
        >
          <div class="flex items-center gap-2">
            <button
              *ngIf="editingProjectId && activeProject"
              type="button"
              (click)="promptDeleteProject(activeProject)"
              class="px-3 py-2 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition cursor-pointer"
            >
              Delete
            </button>
            <span
              *ngIf="!editingProjectId"
              class="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400"
            >
              Press
              <kbd
                class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-300"
                >Enter</kbd
              >
              to create
            </span>
          </div>

          <div class="flex items-center gap-2 ml-auto">
            <button
              type="button"
              (click)="closeProjectModal()"
              [ngClass]="
                dark
                  ? 'bg-[#121923] hover:bg-[#192332] border-slate-800 text-slate-200'
                  : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
              "
              class="px-4 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              (click)="saveProjectModal()"
              class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition cursor-pointer"
            >
              {{ editingProjectId ? 'Save changes' : 'Create project' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TASK EDIT MODAL -->
    <div
      *ngIf="editingTask"
      (click)="closeEditTaskModal()"
      class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
    >
      <div
        (click)="$event.stopPropagation()"
        [ngClass]="
          dark
            ? 'bg-[#0e1520] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        "
        class="w-full max-w-md border rounded-2xl p-6 space-y-4 shadow-2xl"
      >
        <h2 class="text-lg font-extrabold">Edit Task</h2>
        <div class="space-y-3">
          <div>
            <label class="block text-xs font-semibold mb-1">Title</label>
            <input
              type="text"
              [(ngModel)]="editTaskTitle"
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              "
              class="w-full px-3 py-2 rounded-xl border text-xs"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Description</label>
            <textarea
              rows="2"
              [(ngModel)]="editTaskDescription"
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              "
              class="w-full px-3 py-2 rounded-xl border text-xs"
            ></textarea>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-semibold mb-1">Status</label>
              <select
                [(ngModel)]="editTaskStatus"
                [ngClass]="
                  dark
                    ? 'bg-[#121a26] border-slate-800 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                "
                class="w-full px-3 py-2 rounded-xl border text-xs"
              >
                <option value="Todo">To Do</option>
                <option value="InProgress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Priority</label>
              <select
                [(ngModel)]="editTaskPriority"
                [ngClass]="
                  dark
                    ? 'bg-[#121a26] border-slate-800 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                "
                class="w-full px-3 py-2 rounded-xl border text-xs"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Due Date</label>
            <input
              type="date"
              [(ngModel)]="editTaskDueDate"
              [ngClass]="
                dark
                  ? 'bg-[#121a26] border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              "
              class="w-full px-3 py-2 rounded-xl border text-xs"
            />
          </div>
        </div>
        <div class="flex items-center justify-between pt-2">
          <button
            type="button"
            (click)="promptDeleteTask(editingTask, true)"
            class="px-3 py-2 rounded-xl border border-rose-500/30 text-rose-400 text-xs font-semibold cursor-pointer"
          >
            Delete Task
          </button>
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="closeEditTaskModal()"
              class="px-3.5 py-2 rounded-xl border border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              (click)="saveTaskModal()"
              class="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- SETTINGS MODAL -->
    <div
      *ngIf="isSettingsModalOpen"
      (click)="isSettingsModalOpen = false"
      class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
    >
      <div
        (click)="$event.stopPropagation()"
        [ngClass]="
          dark
            ? 'bg-[#0e1520] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        "
        class="w-full max-w-sm border rounded-2xl p-6 space-y-4 shadow-2xl"
      >
        <h2 class="text-base font-extrabold">Workspace Settings</h2>
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold">Theme Mode</span>
          <button
            type="button"
            (click)="toggleTheme()"
            class="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold cursor-pointer"
          >
            {{ dark ? 'Switch to Light' : 'Switch to Dark' }}
          </button>
        </div>
        <div class="flex justify-end pt-2">
          <button
            type="button"
            (click)="isSettingsModalOpen = false"
            class="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>

    <!-- DELETE CONFIRMATION MODAL -->
    <div
      *ngIf="deleteConfirm"
      (click)="deleteConfirm = null"
      class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
    >
      <div
        (click)="$event.stopPropagation()"
        [ngClass]="
          dark
            ? 'bg-[#0e1520] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        "
        class="w-full max-w-sm border rounded-2xl p-6 space-y-4 shadow-2xl"
      >
        <h3 class="text-base font-extrabold">
          Delete {{ deleteConfirm.type === 'project' ? 'Project' : 'Task' }}?
        </h3>
        <p class="text-xs text-slate-400">
          Are you sure you want to delete
          <strong class="text-slate-200">"{{ deleteConfirm.title }}"</strong>?
          This action cannot be undone.
        </p>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            (click)="deleteConfirm = null"
            class="px-3.5 py-2 rounded-xl border border-slate-700 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            (click)="confirmDelete()"
            class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  projects: ProjectDto[] = [];
  selectedProjectId: number | null = null;
  tasks: TaskItemDto[] = [];

  quickProjectTitle = '';
  quickProjectColor = '#10b981';

  newTaskTitle = '';
  newTaskPriority: TaskPriority = 'Medium';
  newTaskDueDate = '';
  newTaskAssigneeId = '';

  usersLookup: TaskAssigneeDto[] = [];
  assigneeOptions: SelectOption[] = [{ value: '', label: 'Unassigned' }];
  assignedToMeOnly = false;

  priorityFilter: 'All' | TaskPriority = 'All';
  overdueOnly = false;
  sortBy: 'newest' | 'oldest' | 'priority' | 'dueDate' = 'newest';
  searchTerm = '';
  viewMode: 'board' | 'list' = 'board';

  draggedTaskId: number | null = null;
  dragOverColumn: TaskStatus | null = null;

  expandedCardTaskId: number | null = null;
  inlineSubtaskDrafts: Record<number, string> = {};

  apiErrorBanner: string | null = null;

  // Profile modal state
  isProfileModalOpen = false;
  profileDetails: UserProfileDetails | null = null;
  editDisplayName = '';
  isSavingName = false;
  profileFeedback = '';
  profileError = '';

  currentPassword = '';
  newPassword = '';
  confirmNewPassword = '';
  isChangingPassword = false;
  passwordFeedback = '';
  passwordError = '';

  // Project modal state
  isProjectModalOpen = false;
  editingProjectId: number | null = null;
  projectFormTitle = '';
  projectFormDescription = '';
  projectFormColor = '#10b981';

  // Edit task modal state
  editingTask: TaskItemDto | null = null;
  editTaskTitle = '';
  editTaskDescription = '';
  editTaskStatus: TaskStatus = 'Todo';
  editTaskPriority: TaskPriority = 'Medium';
  editTaskDueDate = '';
  editTaskAssigneeId = '';
  // Settings & Delete modal state
  isSettingsModalOpen = false;
  deleteConfirm: DeleteConfirmState | null = null;
  mobileMenuOpen = false;
  readonly columns: BoardColumn[] = [
    {
      status: 'Todo',
      label: 'To Do',
      dotClass: 'bg-slate-400',
      countClass: 'text-slate-300',
      accentBarClass: 'bg-slate-400',
    },
    {
      status: 'InProgress',
      label: 'In Progress',
      dotClass: 'bg-amber-400',
      countClass: 'text-amber-300',
      accentBarClass: 'bg-amber-400',
    },
    {
      status: 'Done',
      label: 'Done',
      dotClass: 'bg-emerald-400',
      countClass: 'text-emerald-300',
      accentBarClass: 'bg-emerald-400',
    },
  ];

  readonly priorityOptions: SelectOption[] = [
    { value: 'Low', label: 'Low priority' },
    { value: 'Medium', label: 'Medium priority' },
    { value: 'High', label: 'High priority' },
  ];

  readonly filterOptions: Array<{
    value: 'All' | TaskPriority;
    label: string;
    dotClass?: string;
  }> = [
    { value: 'All', label: 'All' },
    { value: 'High', label: 'High', dotClass: 'bg-rose-400' },
    { value: 'Medium', label: 'Medium', dotClass: 'bg-amber-400' },
    { value: 'Low', label: 'Low', dotClass: 'bg-emerald-400' },
  ];

  readonly sortOptions: SelectOption[] = [
    { value: 'newest', label: 'Sort: Newest' },
    { value: 'oldest', label: 'Sort: Oldest' },
    { value: 'priority', label: 'Sort: Priority' },
    { value: 'dueDate', label: 'Sort: Due Date' },
  ];

  constructor(
    public authService: AuthService,
    private workspaceService: WorkspaceService,
    private toastService: ToastService,
    private themeService: ThemeService,
    private router: Router,
  ) {}
  openTaskDetail(task: TaskItemDto): void {
    const pid = task.projectId ?? this.selectedProjectId;
    if (!pid) return;
    this.router.navigate(['/projects', pid, 'tasks', task.id]);
  }
  get dark(): boolean {
    return this.themeService.isDarkMode;
  }

  get firstName(): string {
    const full = (this.authService.currentUserValue?.fullName || '').trim();
    if (!full) return 'there';
    return full.split(/\s+/)[0];
  }

  get userInitial(): string {
    const source = (
      this.firstName ||
      this.authService.currentUserValue?.email ||
      'U'
    ).trim();
    return source.charAt(0).toUpperCase() || 'U';
  }

  get modalUserInitial(): string {
    const source = (
      this.editDisplayName ||
      this.profileDetails?.fullName ||
      this.authService.currentUserValue?.fullName ||
      this.authService.currentUserValue?.email ||
      'U'
    ).trim();
    return source.charAt(0).toUpperCase() || 'U';
  }

  get activeProject(): ProjectDto | undefined {
    return this.projects.find((p) => p.id === this.selectedProjectId);
  }

  get inProgressCount(): number {
    return this.tasks.filter(
      (t) => this.normalizeStatus(t.status) === 'InProgress',
    ).length;
  }

  get doneCount(): number {
    return this.tasks.filter((t) => this.normalizeStatus(t.status) === 'Done')
      .length;
  }

  get overdueCount(): number {
    return this.tasks.filter((t) => this.isTaskOverdue(t)).length;
  }

  get completionPercent(): number {
    if (this.tasks.length === 0) return 0;
    return Math.round((this.doneCount / this.tasks.length) * 100);
  }

  get profileCompletionRate(): number {
    const total = this.safeNumber(this.profileDetails?.totalTasks);
    const completed = this.safeNumber(this.profileDetails?.completedTasks);
    if (total <= 0) return 0;
    const rate = Math.round((completed / total) * 100);
    return Number.isFinite(rate) ? Math.min(100, Math.max(0, rate)) : 0;
  }

  get filteredTasks(): TaskItemDto[] {
    const query = this.searchTerm.trim().toLowerCase();
    const list = this.tasks.filter((task) => {
      if (
        this.priorityFilter !== 'All' &&
        task.priority !== this.priorityFilter
      ) {
        return false;
      }
      if (this.overdueOnly && !this.isTaskOverdue(task)) {
        return false;
      }
      if (this.assignedToMeOnly) {
        const myId = this.authService.currentUserValue?.userId;
        const assigneeId = task.assignedToUserId ?? task.assignedTo?.id ?? null;
        if (!myId || assigneeId !== myId) return false;
      }
      if (query) {
        const hay = `${task.title} ${task.description ?? ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const rank: Record<string, number> = { High: 3, Medium: 2, Low: 1 };
    return [...list].sort((a, b) => {
      if (this.sortBy === 'oldest') {
        return a.id - b.id;
      }
      if (this.sortBy === 'priority') {
        return (rank[b.priority] ?? 0) - (rank[a.priority] ?? 0);
      }
      if (this.sortBy === 'dueDate') {
        const da = a.dueDate
          ? new Date(a.dueDate).getTime()
          : Number.MAX_SAFE_INTEGER;
        const db = b.dueDate
          ? new Date(b.dueDate).getTime()
          : Number.MAX_SAFE_INTEGER;
        return da - db;
      }
      return b.id - a.id;
    });
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadUsersLookup();
  }

  safeNumber(val: unknown): number {
    const n = Number(val ?? 0);
    return Number.isFinite(n) ? Math.max(0, n) : 0;
  }
  loadUsersLookup(): void {
    this.workspaceService.getUsersLookup().subscribe({
      next: (users) => {
        this.usersLookup = users ?? [];
        this.assigneeOptions = [
          { value: '', label: 'Unassigned' },
          ...this.usersLookup.map((u) => ({
            value: String(u.id),
            label: u.fullName || u.email || `User #${u.id}`,
          })),
        ];
      },
      error: () => {
        this.assigneeOptions = [{ value: '', label: 'Unassigned' }];
      },
    });
  }

  onNewTaskAssigneeChange(val: string): void {
    this.newTaskAssigneeId = val;
  }

  getInitials(name?: string | null): string {
    if (!name) return '?';
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }
  normalizeStatus(status: unknown): TaskStatus {
    const s = String(status ?? '')
      .toLowerCase()
      .replace(/\s+/g, '');
    if (s === 'inprogress') return 'InProgress';
    if (s === 'done' || s === 'completed') return 'Done';
    return 'Todo';
  }

  getTasksForColumn(status: TaskStatus): TaskItemDto[] {
    return this.filteredTasks.filter(
      (t) => this.normalizeStatus(t.status) === status,
    );
  }

  isTaskOverdue(task: TaskItemDto): boolean {
    if (!task.dueDate || this.normalizeStatus(task.status) === 'Done') {
      return false;
    }
    const due = new Date(task.dueDate);
    if (Number.isNaN(due.getTime())) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    return due < today;
  }

  formatShortDate(raw: string): string {
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  priorityBadgeClass(priority: TaskPriority): string {
    if (priority === 'High') {
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    }
    if (priority === 'Low') {
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    }
    return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  }

  completedSubtaskCount(task: TaskItemDto): number {
    return (task.subtasks ?? []).filter((s) => s.isCompleted).length;
  }

  subtaskProgressPercent(task: TaskItemDto): number {
    const total = task.subtasks?.length ?? 0;
    if (total === 0) return 0;
    return Math.round((this.completedSubtaskCount(task) / total) * 100);
  }

  onNewTaskPriorityChange(val: string): void {
    this.newTaskPriority = val as TaskPriority;
  }

  onSortChange(val: string): void {
    this.sortBy = val as 'newest' | 'oldest' | 'priority' | 'dueDate';
  }

  toggleTheme(): void {
    this.themeService.toggleDarkMode();
  }

  loadProjects(preferredProjectId?: number): void {
    this.workspaceService.getProjects().subscribe({
      next: (list) => {
        this.projects = list ?? [];
        if (this.projects.length === 0) {
          this.selectedProjectId = null;
          this.tasks = [];
          return;
        }
        const targetId =
          preferredProjectId ?? this.selectedProjectId ?? this.projects[0].id;
        const found = this.projects.find((p) => p.id === targetId);
        this.selectProject(found ? found.id : this.projects[0].id);
      },
      error: (err: HttpErrorResponse) => {
        this.handleApiError(err, 'Failed to load projects.');
      },
    });
  }

  selectProject(projectId: number): void {
    this.selectedProjectId = projectId;
    this.loadTasks(projectId);
  }

  loadTasks(projectId: number): void {
    this.workspaceService.getTasks(projectId).subscribe({
      next: (list) => {
        this.tasks = (list ?? []).map((t) => ({
          ...t,
          status: this.normalizeStatus(t.status),
          subtasks: t.subtasks ?? [],
        }));
      },
      error: (err: HttpErrorResponse) => {
        this.tasks = [];
        this.handleApiError(err, 'Failed to load tasks for this project.');
      },
    });
  }

  addQuickProject(): void {
    const title = this.quickProjectTitle.trim();
    if (!title) return;

    this.workspaceService
      .createProject({
        title,
        description: '',
        colorHex: this.quickProjectColor || '#10b981',
      })
      .subscribe({
        next: (created) => {
          this.quickProjectTitle = '';
          this.toastService.show('Project created');
          this.loadProjects(created.id);
        },
        error: (err: HttpErrorResponse) => {
          this.handleApiError(err, 'Failed to create project.');
        },
      });
  }

  openNewProjectModal(): void {
    this.editingProjectId = null;
    this.projectFormTitle = '';
    this.projectFormDescription = '';
    this.projectFormColor = '#10b981';
    this.isProjectModalOpen = true;
  }

  openEditProjectModal(): void {
    if (!this.activeProject) return;
    this.editingProjectId = this.activeProject.id;
    this.projectFormTitle = this.activeProject.title;
    this.projectFormDescription = this.activeProject.description ?? '';
    this.projectFormColor = this.activeProject.colorHex || '#10b981';
    this.isProjectModalOpen = true;
  }

  closeProjectModal(): void {
    this.isProjectModalOpen = false;
    this.editingProjectId = null;
  }

  saveProjectModal(): void {
    const title = this.projectFormTitle.trim();
    if (!title) return;

    if (this.editingProjectId) {
      this.workspaceService
        .updateProject(this.editingProjectId, {
          title,
          description: this.projectFormDescription.trim(),
          colorHex: this.projectFormColor,
        })
        .subscribe({
          next: (updated) => {
            this.closeProjectModal();
            this.toastService.show('Project updated');
            this.loadProjects(updated.id);
          },
          error: (err: HttpErrorResponse) => {
            this.handleApiError(err, 'Failed to update project.');
          },
        });
    } else {
      this.workspaceService
        .createProject({
          title,
          description: this.projectFormDescription.trim(),
          colorHex: this.projectFormColor,
        })
        .subscribe({
          next: (created) => {
            this.closeProjectModal();
            this.toastService.show('Project created');
            this.loadProjects(created.id);
          },
          error: (err: HttpErrorResponse) => {
            this.handleApiError(err, 'Failed to create project.');
          },
        });
    }
  }

  promptDeleteProject(project: ProjectDto): void {
    this.deleteConfirm = {
      type: 'project',
      id: project.id,
      title: project.title,
      taskCount: project.taskCount,
      fromEditProjectModal: true,
    };
  }

  addTask(): void {
    const title = this.newTaskTitle.trim();
    if (!title || !this.selectedProjectId) return;

    this.workspaceService
      .createTask({
        projectId: this.selectedProjectId,
        title,
        description: '',
        status: 'Todo',
        priority: this.newTaskPriority,
        dueDate: this.newTaskDueDate || undefined,
        assignedToUserId: this.newTaskAssigneeId
          ? Number(this.newTaskAssigneeId)
          : null,
      })
      .subscribe({
        next: (created) => {
          this.tasks = [
            {
              ...created,
              status: this.normalizeStatus(created.status),
              subtasks: created.subtasks ?? [],
            },
            ...this.tasks,
          ];
          this.newTaskTitle = '';
          this.newTaskDueDate = '';
          this.newTaskAssigneeId = '';
          this.toastService.show('Task added');
        },
        error: (err: HttpErrorResponse) => {
          this.handleApiError(err, 'Failed to create task.');
        },
      });
  }
  openEditTaskModal(task: TaskItemDto): void {
    this.editingTask = task;
    this.editTaskTitle = task.title;
    this.editTaskDescription = task.description ?? '';
    this.editTaskStatus = this.normalizeStatus(task.status);
    this.editTaskPriority = task.priority;
    this.editTaskDueDate = task.dueDate ? task.dueDate.slice(0, 10) : '';
    const assigneeId = task.assignedToUserId ?? task.assignedTo?.id ?? null;
    this.editTaskAssigneeId = assigneeId ? String(assigneeId) : '';
  }

  closeEditTaskModal(): void {
    this.editingTask = null;
  }

  saveTaskModal(): void {
    if (!this.editingTask) return;
    const title = this.editTaskTitle.trim();
    if (!title) return;

    const targetId = this.editingTask.id;
    const nextAssigneeId = this.editTaskAssigneeId
      ? Number(this.editTaskAssigneeId)
      : null;

    this.workspaceService
      .updateTask(targetId, {
        title,
        description: this.editTaskDescription.trim(),
        status: this.editTaskStatus,
        priority: this.editTaskPriority,
        dueDate: this.editTaskDueDate || undefined,
        assignedToUserId: nextAssigneeId,
      })
      .subscribe({
        next: (updated) => {
          this.workspaceService.assignTask(targetId, nextAssigneeId).subscribe({
            next: (assignedUpdated) => {
              const merged = { ...updated, ...assignedUpdated };
              this.tasks = this.tasks.map((t) =>
                t.id === targetId
                  ? {
                      ...t,
                      ...merged,
                      status: this.normalizeStatus(merged.status),
                      subtasks: merged.subtasks ?? t.subtasks ?? [],
                    }
                  : t,
              );
              this.closeEditTaskModal();
              this.toastService.show('Task updated');
            },
            error: (err: HttpErrorResponse) => {
              this.handleApiError(
                err,
                'Task saved, but failed to update assignee.',
              );
            },
          });
        },
        error: (err: HttpErrorResponse) => {
          this.handleApiError(err, 'Failed to update task.');
        },
      });
  }
  readonly accentSwatches: string[] = [
    '#10b981',
    '#3b82f6',
    '#8b5cf6',
    '#ec4899',
    '#ef4444',
    '#f59e0b',
    '#06b6d4',
  ];

  get previewCompletedCount(): number {
    if (!this.editingProjectId) return 0;
    return (
      this.projects.find((p) => p.id === this.editingProjectId)
        ?.completedTaskCount ?? 0
    );
  }

  get previewTaskCount(): number {
    if (!this.editingProjectId) return 0;
    return (
      this.projects.find((p) => p.id === this.editingProjectId)?.taskCount ?? 0
    );
  }

  onProjectModalEnter(event: Event): void {
    const kbEvent = event as KeyboardEvent;
    const target = kbEvent.target as HTMLElement | null;
    if (target?.tagName === 'TEXTAREA') return;
    kbEvent.preventDefault();
    this.saveProjectModal();
  }
  promptDeleteTask(task: TaskItemDto, fromEditModal = false): void {
    this.deleteConfirm = {
      type: 'task',
      id: task.id,
      title: task.title,
      fromEditTaskModal: fromEditModal,
    };
  }

  confirmDelete(): void {
    if (!this.deleteConfirm) return;
    const target = this.deleteConfirm;
    this.deleteConfirm = null;

    if (target.type === 'task') {
      this.workspaceService.deleteTask(target.id).subscribe({
        next: () => {
          this.tasks = this.tasks.filter((t) => t.id !== target.id);
          if (target.fromEditTaskModal) {
            this.closeEditTaskModal();
          }
          this.toastService.show('Task deleted');
        },
        error: (err: HttpErrorResponse) => {
          this.handleApiError(err, 'Failed to delete task.');
        },
      });
    } else {
      this.workspaceService.deleteProject(target.id).subscribe({
        next: () => {
          if (target.fromEditProjectModal) {
            this.closeProjectModal();
          }
          if (this.selectedProjectId === target.id) {
            this.selectedProjectId = null;
            this.tasks = [];
          }
          this.toastService.show('Project deleted');
          this.loadProjects();
        },
        error: (err: HttpErrorResponse) => {
          this.handleApiError(err, 'Failed to delete project.');
        },
      });
    }
  }

  onDragStart(taskId: number): void {
    this.draggedTaskId = taskId;
  }

  onDragOver(event: DragEvent, status: TaskStatus): void {
    event.preventDefault();
    this.dragOverColumn = status;
  }

  onDragLeave(): void {
    this.dragOverColumn = null;
  }

  onDrop(event: DragEvent, targetStatus: TaskStatus): void {
    event.preventDefault();
    this.dragOverColumn = null;
    const taskId = this.draggedTaskId;
    this.draggedTaskId = null;

    if (taskId == null) return;
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task || this.normalizeStatus(task.status) === targetStatus) return;

    this.workspaceService
      .updateTask(task.id, {
        title: task.title,
        description: task.description ?? '',
        status: targetStatus,
        priority: task.priority,
        dueDate: task.dueDate || undefined,
      })
      .subscribe({
        next: (updated) => {
          this.tasks = this.tasks.map((t) =>
            t.id === task.id
              ? {
                  ...t,
                  ...updated,
                  status: this.normalizeStatus(updated.status ?? targetStatus),
                }
              : t,
          );
        },
        error: (err: HttpErrorResponse) => {
          this.handleApiError(err, 'Failed to move task.');
        },
      });
  }

  toggleCardSubtasks(taskId: number, event: MouseEvent): void {
    event.stopPropagation();
    this.expandedCardTaskId =
      this.expandedCardTaskId === taskId ? null : taskId;
  }

  toggleCardSubtask(task: TaskItemDto, sub: SubtaskDto): void {
    const nextCompleted = !sub.isCompleted;
    const sortOrder = this.safeNumber(sub.sortOrder);
    this.workspaceService
      .updateSubtask(task.id, sub.id, {
        title: sub.title,
        isCompleted: nextCompleted,
        sortOrder,
      })
      .subscribe({
        next: () => {
          task.subtasks = (task.subtasks ?? []).map((s) =>
            s.id === sub.id ? { ...s, isCompleted: nextCompleted } : s,
          );
        },
        error: (err: HttpErrorResponse) => {
          this.handleApiError(err, 'Failed to update subtask.');
        },
      });
  }

  addInlineSubtask(task: TaskItemDto): void {
    const title = (this.inlineSubtaskDrafts[task.id] ?? '').trim();
    if (!title) return;

    const sortOrder = task.subtasks?.length ?? 0;

    this.workspaceService
      .createSubtask(task.id, { title, sortOrder })
      .subscribe({
        next: (created) => {
          task.subtasks = [...(task.subtasks ?? []), created];
          this.inlineSubtaskDrafts[task.id] = '';
        },
        error: (err: HttpErrorResponse) => {
          this.handleApiError(err, 'Failed to add subtask.');
        },
      });
  }

  removeCardSubtask(task: TaskItemDto, subtaskId: number): void {
    this.workspaceService.deleteSubtask(task.id, subtaskId).subscribe({
      next: () => {
        task.subtasks = (task.subtasks ?? []).filter((s) => s.id !== subtaskId);
      },
      error: (err: HttpErrorResponse) => {
        this.handleApiError(err, 'Failed to delete subtask.');
      },
    });
  }

  // Profile modal methods
  openProfileModal(): void {
    this.profileFeedback = '';
    this.profileError = '';
    this.passwordFeedback = '';
    this.passwordError = '';
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmNewPassword = '';

    const current = this.authService.currentUserValue;
    this.editDisplayName = current?.fullName ?? '';
    this.profileDetails = {
      userId: current?.userId ?? 0,
      fullName: current?.fullName ?? '',
      email: current?.email ?? '',
      projectsCount: this.projects.length,
      totalProjects: this.projects.length,
      totalTasks: this.tasks.length,
      completedTasks: this.doneCount,
      inProgressTasks: this.inProgressCount,
      overdueTasks: this.overdueCount,
      completedSubtasks: this.tasks.reduce(
        (acc, t) => acc + this.completedSubtaskCount(t),
        0,
      ),
      totalSubtasks: this.tasks.reduce(
        (acc, t) => acc + (t.subtasks?.length ?? 0),
        0,
      ),
      completionRate: this.completionPercent,
    } as UserProfileDetails;

    this.isProfileModalOpen = true;

    this.authService.getProfileDetails().subscribe({
      next: (details) => {
        this.profileDetails = {
          ...details,
          projectsCount: this.safeNumber(
            details.projectsCount ?? details.totalProjects,
          ),
          totalProjects: this.safeNumber(
            details.totalProjects ?? details.projectsCount,
          ),
        } as UserProfileDetails;
        this.editDisplayName = details.fullName || this.editDisplayName;
      },
      error: () => {
        // Keep fallback values already populated above so modal never shows NaN or blanks
      },
    });
  }

  closeProfileModal(): void {
    this.isProfileModalOpen = false;
  }

  saveDisplayName(): void {
    this.profileFeedback = '';
    this.profileError = '';
    const trimmed = this.editDisplayName.trim();
    if (!trimmed) {
      this.profileError = 'Display name cannot be empty.';
      return;
    }

    this.isSavingName = true;
    this.authService.updateProfileName(trimmed).subscribe({
      next: (updated) => {
        this.isSavingName = false;
        this.editDisplayName = updated.fullName;
        if (this.profileDetails) {
          this.profileDetails = {
            ...this.profileDetails,
            fullName: updated.fullName,
          };
        }
        this.profileFeedback = 'Display name updated.';
        this.toastService.show('Profile updated');
      },
      error: (err: HttpErrorResponse) => {
        this.isSavingName = false;
        this.profileError =
          err?.error?.message || 'Could not update display name.';
      },
    });
  }

  submitPasswordChange(): void {
    this.passwordFeedback = '';
    this.passwordError = '';

    if (
      !this.currentPassword ||
      !this.newPassword ||
      !this.confirmNewPassword
    ) {
      this.passwordError = 'Please complete all password fields.';
      return;
    }
    if (this.newPassword.length < 6) {
      this.passwordError = 'New password must be at least 6 characters.';
      return;
    }
    if (this.newPassword !== this.confirmNewPassword) {
      this.passwordError = 'New passwords do not match.';
      return;
    }

    this.isChangingPassword = true;
    this.authService
      .changePassword(this.currentPassword, this.newPassword)
      .subscribe({
        next: (res) => {
          this.isChangingPassword = false;
          this.passwordFeedback = res?.message || 'Password updated.';
          this.currentPassword = '';
          this.newPassword = '';
          this.confirmNewPassword = '';
          this.toastService.show('Password updated');
        },
        error: (err: HttpErrorResponse) => {
          this.isChangingPassword = false;
          this.passwordError =
            err?.error?.message || 'Could not update password.';
        },
      });
  }

  openSettingsModal(): void {
    this.isSettingsModalOpen = true;
  }

  private handleApiError(
    err: HttpErrorResponse,
    fallbackMessage: string,
  ): void {
    const statusText = err.status ? ` (HTTP ${err.status})` : '';
    const serverMsg =
      typeof err.error === 'string'
        ? err.error
        : err.error?.message || err.error?.title || '';
    const message = serverMsg
      ? `${serverMsg}${statusText}`
      : `${fallbackMessage}${statusText}`;
    this.apiErrorBanner = message;
    this.toastService.show(message);
  }
}
