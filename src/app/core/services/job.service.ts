import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Job, JobRequest } from '../models/job.model';
import { ApiResponse, PageResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class JobService {
  private readonly apiUrl = `${environment.apiUrl}/jobs`;

  constructor(private readonly http: HttpClient) {}

  getPublishedJobs(page: number = 0, size: number = 10, search?: string): Observable<ApiResponse<PageResponse<Job>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<ApiResponse<PageResponse<Job>>>(`${this.apiUrl}/public`, { params });
  }

  getJobById(id: string): Observable<ApiResponse<Job>> {
    return this.http.get<ApiResponse<Job>>(`${this.apiUrl}/public/${id}`);
  }

  createJob(request: JobRequest): Observable<ApiResponse<Job>> {
    return this.http.post<ApiResponse<Job>>(this.apiUrl, request);
  }

  updateJob(id: string, request: JobRequest): Observable<ApiResponse<Job>> {
    return this.http.put<ApiResponse<Job>>(`${this.apiUrl}/${id}`, request);
  }

  getMyJobs(page: number = 0, size: number = 10): Observable<ApiResponse<PageResponse<Job>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<ApiResponse<PageResponse<Job>>>(`${this.apiUrl}/my`, { params });
  }

  getAllJobs(page: number = 0, size: number = 10, sortBy: string = 'createdAt', direction: string = 'desc'): Observable<ApiResponse<PageResponse<Job>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<ApiResponse<PageResponse<Job>>>(`${this.apiUrl}/all`, { params });
  }

  publishJob(id: string): Observable<ApiResponse<Job>> {
    return this.http.put<ApiResponse<Job>>(`${this.apiUrl}/${id}/publish`, null);
  }

  unpublishJob(id: string): Observable<ApiResponse<Job>> {
    return this.http.put<ApiResponse<Job>>(`${this.apiUrl}/${id}/unpublish`, null);
  }

  closeJob(id: string): Observable<ApiResponse<Job>> {
    return this.http.put<ApiResponse<Job>>(`${this.apiUrl}/${id}/close`, null);
  }

  deleteJob(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
