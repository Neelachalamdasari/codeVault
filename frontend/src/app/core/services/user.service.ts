import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  DeleteUserProfileResponse,
  UpdateUserProfileRequest,
  UserProfile,
} from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getAllUsers(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(`${this.apiUrl}/user/allUsers`);
  }

  getUserProfile(id: string): Observable<UserProfile> {
    return this.http.get<UserProfile>(
      `${this.apiUrl}/user/userProfile/${encodeURIComponent(id)}`
    );
  }

  updateUserProfile(
    id: string,
    payload: UpdateUserProfileRequest
  ): Observable<UserProfile> {
    return this.http.put<UserProfile>(
      `${this.apiUrl}/user/updateProfile/${encodeURIComponent(id)}`,
      payload
    );
  }

  deleteUserProfile(id: string): Observable<DeleteUserProfileResponse> {
    return this.http.delete<DeleteUserProfileResponse>(
      `${this.apiUrl}/user/deleteProfile/${encodeURIComponent(id)}`
    );
  }
}
