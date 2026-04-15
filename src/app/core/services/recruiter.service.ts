import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';

export interface RecruiterProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  headline?: string;
  company?: string;
  department?: string;
  location?: string;
  linkedinUrl?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecruiterProfileUpdateRequest {
  headline?: string;
  company?: string;
  department?: string;
  location?: string;
  linkedinUrl?: string;
  phone?: string;
}

@Injectable({ providedIn: 'root' })
export class RecruiterService {
  private readonly apiUrl = `${environment.apiUrl}/recruiters`;

  constructor(private readonly http: HttpClient) {}

  getMyProfile(): Observable<ApiResponse<RecruiterProfile>> {
    return this.http.get<ApiResponse<RecruiterProfile>>(`${this.apiUrl}/me`);
  }

  getProfile(userId: string): Observable<ApiResponse<RecruiterProfile>> {
    return this.http.get<ApiResponse<RecruiterProfile>>(`${this.apiUrl}/${userId}`);
  }

  updateProfile(request: RecruiterProfileUpdateRequest): Observable<ApiResponse<RecruiterProfile>> {
    return this.http.put<ApiResponse<RecruiterProfile>>(`${this.apiUrl}/me`, request);
  }
}
