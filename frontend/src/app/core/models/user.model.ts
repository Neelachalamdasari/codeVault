import { Repository } from './repository.model';

export interface AuthUser {
  _id: string;
  username: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserProfile {
  _id: string;
  username: string;
  email: string;
  repositories: Array<Repository | string>;
  followedUsers: string[];
  starRepos: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateUserProfileRequest {
  email?: string;
  password?: string;
}

export interface DeleteUserProfileResponse {
  message: string;
}
