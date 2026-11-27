import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import {
  CreateProjectRequest,
  CreateSubtaskRequest,
  CreateTaskRequest,
  ProjectDto,
  SubtaskDto,
  TaskItemDto,
  UpdateProjectRequest,
  UpdateSubtaskRequest,
  UpdateTaskRequest,
} from '../models/workspace.models';

const API_BASE_URL = 'https://localhost:7218/api';

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  constructor(private http: HttpClient) {}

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
