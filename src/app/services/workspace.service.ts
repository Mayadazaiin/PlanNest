import { Injectable, isDevMode } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import {
  AssignTaskRequest,
  CreateProjectRequest,
  CreateSubtaskRequest,
  CreateTaskRequest,
  ProjectDto,
  SubtaskDto,
  TaskAssigneeDto,
  TaskItemDto,
  UpdateProjectRequest,
  UpdateSubtaskRequest,
  UpdateTaskRequest,
} from '../models/workspace.models';

// Local: your own API. Online: same site, so no address is needed.
const API_BASE_URL = isDevMode() ? 'https://localhost:7218/api' : '/api';

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  constructor(private http: HttpClient) {}

  getUsersLookup(): Observable<TaskAssigneeDto[]> {
    return this.http.get<TaskAssigneeDto[]>(`${API_BASE_URL}/users/lookup`);
  }

  getProjects(): Observable<ProjectDto[]> {
    return this.http.get<ProjectDto[]>(`${API_BASE_URL}/projects`);
  }

  createProject(payload: CreateProjectRequest): Observable<ProjectDto> {
    return this.http.post<ProjectDto>(`${API_BASE_URL}/projects`, payload);
  }

  updateProject(
    projectId: number,
    payload: UpdateProjectRequest,
  ): Observable<ProjectDto> {
    return this.http.put<ProjectDto>(
      `${API_BASE_URL}/projects/${projectId}`,
      payload,
    );
  }

  deleteProject(projectId: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/projects/${projectId}`);
  }

  getTasks(projectId: number): Observable<TaskItemDto[]> {
    return this.http
      .get<TaskItemDto[]>(`${API_BASE_URL}/projects/${projectId}/tasks`)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          if (err.status === 404) {
            return this.http.get<TaskItemDto[]>(`${API_BASE_URL}/tasks`, {
              params: { projectId: String(projectId) },
            });
          }
          return throwError(() => err);
        }),
      );
  }

  createTask(payload: CreateTaskRequest): Observable<TaskItemDto> {
    return this.http.post<TaskItemDto>(`${API_BASE_URL}/tasks`, payload);
  }

  updateTask(
    taskId: number,
    payload: UpdateTaskRequest,
  ): Observable<TaskItemDto> {
    return this.http.put<TaskItemDto>(
      `${API_BASE_URL}/tasks/${taskId}`,
      payload,
    );
  }

  assignTask(
    taskId: number,
    assignedToUserId: number | null,
  ): Observable<TaskItemDto> {
    const payload: AssignTaskRequest = { assignedToUserId };
    return this.http.patch<TaskItemDto>(
      `${API_BASE_URL}/tasks/${taskId}/assign`,
      payload,
    );
  }

  deleteTask(taskId: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/tasks/${taskId}`);
  }

  createSubtask(
    taskId: number,
    payload: CreateSubtaskRequest,
  ): Observable<SubtaskDto> {
    return this.http.post<SubtaskDto>(
      `${API_BASE_URL}/tasks/${taskId}/subtasks`,
      payload,
    );
  }

  updateSubtask(
    taskId: number,
    subtaskId: number,
    payload: UpdateSubtaskRequest,
  ): Observable<SubtaskDto> {
    return this.http.put<SubtaskDto>(
      `${API_BASE_URL}/tasks/${taskId}/subtasks/${subtaskId}`,
      payload,
    );
  }

  deleteSubtask(taskId: number, subtaskId: number): Observable<void> {
    return this.http.delete<void>(
      `${API_BASE_URL}/tasks/${taskId}/subtasks/${subtaskId}`,
    );
  }
}
