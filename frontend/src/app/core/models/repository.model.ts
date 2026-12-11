import { Issue } from './issue.model';

export interface PopulatedOwner {
  _id: string;
  username: string;
  email?: string;
}

export type RepositoryOwner = string | PopulatedOwner;

export interface Repository {
  _id: string;
  name: string;
  description?: string;
  content: string[];
  visibility?: boolean;
  owner: RepositoryOwner;
  issues: Array<Issue | string>;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateRepositoryRequest {
  owner: string;
  name: string;
  description?: string;
  visibility: boolean;
  content: string[];
  issues: string[];
}

export interface CreateRepositoryResponse {
  message: string;
  repositoryID: string;
}

export interface UserRepositoriesResponse {
  message: string;
  repositories: Repository[];
}

export interface UpdateRepositoryRequest {
  description: string;
  content?: string;
}

export interface UpdateRepositoryResponse {
  message: string;
  repository: Repository;
}

export interface ToggleVisibilityResponse {
  message: string;
  repository: Repository;
}

export interface DeleteRepositoryResponse {
  message: string;
}
