import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateRepositoryRequest,
  CreateRepositoryResponse,
  DeleteRepositoryResponse,
  Repository,
  ToggleVisibilityResponse,
  UpdateRepositoryRequest,
  UpdateRepositoryResponse,
  UserRepositoriesResponse,
} from '../models/repository.model';

@Injectable({
  providedIn: 'root',
})
export class RepositoryService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  createRepository(
    payload: CreateRepositoryRequest
  ): Observable<CreateRepositoryResponse> {
    return this.http.post<CreateRepositoryResponse>(
      `${this.apiUrl}/repo/create`,
      payload
    );
  }

  getAllRepositories(): Observable<Repository[]> {
    return this.http.get<Repository[]>(`${this.apiUrl}/repo/all`);
  }

  getUserRepositories(userId: string): Observable<Repository[]> {
    return this.http
      .get<UserRepositoriesResponse>(
        `${this.apiUrl}/repo/user/${encodeURIComponent(userId)}`
      )
      .pipe(
        map((res) => (Array.isArray(res.repositories) ? res.repositories : [])),
        catchError((error: unknown) => {
          // Backend returns 404 when a user has zero repositories.
          if (error instanceof HttpErrorResponse && error.status === 404) {
            return of([]);
          }
          return throwError(() => error);
        })
      );
  }

  getRepositoryById(id: string): Observable<Repository | null> {
    return this.http
      .get<Repository[]>(`${this.apiUrl}/repo/${encodeURIComponent(id)}`)
      .pipe(map((repos) => (Array.isArray(repos) && repos.length > 0 ? repos[0] : null)));
  }

  getRepositoriesByName(name: string): Observable<Repository[]> {
    return this.http
      .get<Repository[]>(`${this.apiUrl}/repo/name/${encodeURIComponent(name)}`)
      .pipe(map((repos) => (Array.isArray(repos) ? repos : [])));
  }

  updateRepository(
    id: string,
    payload: UpdateRepositoryRequest
  ): Observable<UpdateRepositoryResponse> {
    return this.http.put<UpdateRepositoryResponse>(
      `${this.apiUrl}/repo/update/${encodeURIComponent(id)}`,
      payload
    );
  }

  toggleVisibility(id: string): Observable<ToggleVisibilityResponse> {
    return this.http.patch<ToggleVisibilityResponse>(
      `${this.apiUrl}/repo/toggle/${encodeURIComponent(id)}`,
      {}
    );
  }

  deleteRepository(id: string): Observable<DeleteRepositoryResponse> {
    return this.http.delete<DeleteRepositoryResponse>(
      `${this.apiUrl}/repo/delete/${encodeURIComponent(id)}`
    );
  }
}
