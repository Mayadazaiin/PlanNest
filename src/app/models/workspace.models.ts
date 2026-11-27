export type TaskStatus = 'Todo' | 'InProgress' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface AuthResponse {
  token: string;
  userId: number;
  fullName: string;
  email: string;
}

export interface UserProfileDetails {
  userId: number;
  fullName: string;
  email: string;
  role?: string;
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  totalSubtasks: number;
  completedSubtasks: number;
}

export interface ProjectDto {
  id: number;
  title: string;
  description: string | null;
  colorHex: string;
  taskCount: number;
  completedTaskCount: number;
}

export interface CreateProjectRequest {
  title: string;
  description?: string | null;
  colorHex: string;
}

export interface UpdateProjectRequest {
  title: string;
  description?: string | null;
  colorHex: string;
}

export interface SubtaskDto {
  id: number;
  taskItemId: number;
  title: string;
  isCompleted: boolean;
  sortOrder: number;
}

export interface CreateSubtaskRequest {
  title: string;
  sortOrder: number;
}

export interface UpdateSubtaskRequest {
  title: string;
  isCompleted: boolean;
  sortOrder: number;
}

export interface TaskItemDto {
  id: number;
  projectId: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  subtasks?: SubtaskDto[];
}

export interface CreateTaskRequest {
  title: string;
  description?: string | null;
  projectId: number;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
}

export interface UpdateTaskRequest {
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
}
export interface AuthResponse {
  token: string;
  userId: number;
  fullName: string;
  email: string;
}

export interface UserProfileDetails {
  userId: number;
  fullName: string;
  email: string;
  projectsCount: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completedSubtasks: number;
  totalSubtasks: number;
  completionRate: number;
}
