import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CandidateProfile,
  CandidateProfileUpdateRequest,
  Education,
  EducationRequest,
  Experience,
  ExperienceRequest
} from '../models/candidate.model';
import { ApiResponse, PageResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class CandidateService {
  private readonly apiUrl = `${environment.apiUrl}/candidates`;

  constructor(private readonly http: HttpClient) {}

  getMyProfile(): Observable<ApiResponse<CandidateProfile>> {
    return this.http.get<ApiResponse<CandidateProfile>>(`${this.apiUrl}/me`);
  }

  getProfile(userId: string): Observable<ApiResponse<CandidateProfile>> {
    return this.http.get<ApiResponse<CandidateProfile>>(`${this.apiUrl}/${userId}`);
  }

  updateProfile(request: CandidateProfileUpdateRequest): Observable<ApiResponse<CandidateProfile>> {
    return this.http.put<ApiResponse<CandidateProfile>>(`${this.apiUrl}/me`, request);
  }

  uploadResume(file: File): Observable<ApiResponse<string>> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<ApiResponse<string>>(`${this.apiUrl}/me/resume`, formData);
  }

  addEducation(request: EducationRequest): Observable<ApiResponse<Education>> {
    return this.http.post<ApiResponse<Education>>(`${this.apiUrl}/me/education`, request);
  }

  updateEducation(id: string, request: EducationRequest): Observable<ApiResponse<Education>> {
    return this.http.put<ApiResponse<Education>>(`${this.apiUrl}/me/education/${id}`, request);
  }

  deleteEducation(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/me/education/${id}`);
  }

  addExperience(request: ExperienceRequest): Observable<ApiResponse<Experience>> {
    return this.http.post<ApiResponse<Experience>>(`${this.apiUrl}/me/experience`, request);
  }

  updateExperience(id: string, request: ExperienceRequest): Observable<ApiResponse<Experience>> {
    return this.http.put<ApiResponse<Experience>>(`${this.apiUrl}/me/experience/${id}`, request);
  }

  deleteExperience(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/me/experience/${id}`);
  }

  searchCandidates(keyword: string, page: number = 0, size: number = 10): Observable<ApiResponse<PageResponse<CandidateProfile>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    if (keyword) {
      params = params.set('keyword', keyword);
    }
    return this.http.get<ApiResponse<PageResponse<CandidateProfile>>>(`${this.apiUrl}/search`, { params });
  }
}
