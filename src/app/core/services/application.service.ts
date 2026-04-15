import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApplicationDto, ApplicationRequest, ApplicationStageUpdateRequest } from '../models/application.model';
import { ApiResponse, PageResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private readonly apiUrl = `${environment.apiUrl}/applications`;

  constructor(private readonly http: HttpClient) {}

  apply(request: ApplicationRequest, resume?: File): Observable<ApiResponse<ApplicationDto>> {
    const formData = new FormData();
    formData.append('application', new Blob([JSON.stringify(request)], { type: 'application/json' }));

    if (resume) {
      formData.append('resume', resume, resume.name);
    }

    return this.http.post<ApiResponse<ApplicationDto>>(this.apiUrl, formData);
  }

  getMyApplications(page: number = 0, size: number = 10): Observable<ApiResponse<PageResponse<ApplicationDto>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<ApiResponse<PageResponse<ApplicationDto>>>(`${this.apiUrl}/my`, { params });
  }

  getManagedApplications(page: number = 0, size: number = 10): Observable<ApiResponse<PageResponse<ApplicationDto>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<ApiResponse<PageResponse<ApplicationDto>>>(`${this.apiUrl}/manage`, { params });
  }

  getApplicationById(id: string): Observable<ApiResponse<ApplicationDto>> {
    return this.http.get<ApiResponse<ApplicationDto>>(`${this.apiUrl}/${id}`);
  }

  getApplicationsByJob(jobId: string, page: number = 0, size: number = 10): Observable<ApiResponse<PageResponse<ApplicationDto>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<ApiResponse<PageResponse<ApplicationDto>>>(`${this.apiUrl}/job/${jobId}`, { params });
  }

  updateStage(id: string, request: ApplicationStageUpdateRequest): Observable<ApiResponse<ApplicationDto>> {
    return this.http.put<ApiResponse<ApplicationDto>>(`${this.apiUrl}/${id}/stage`, request);
  }

  rateCandidate(id: string, rating: number): Observable<ApiResponse<ApplicationDto>> {
    const params = new HttpParams().set('rating', rating.toString());
    return this.http.put<ApiResponse<ApplicationDto>>(`${this.apiUrl}/${id}/rate`, null, { params });
  }

  withdrawApplication(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}/withdraw`);
  }
}
