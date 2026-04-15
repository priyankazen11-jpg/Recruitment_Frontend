import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InterviewDto, InterviewRequest, InterviewFeedbackRequest } from '../models/interview.model';
import { ApiResponse, PageResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class InterviewService {
  private readonly apiUrl = `${environment.apiUrl}/interviews`;

  constructor(private readonly http: HttpClient) {}

  scheduleInterview(request: InterviewRequest): Observable<ApiResponse<InterviewDto>> {
    return this.http.post<ApiResponse<InterviewDto>>(this.apiUrl, request);
  }

  getInterviewById(id: string): Observable<ApiResponse<InterviewDto>> {
    return this.http.get<ApiResponse<InterviewDto>>(`${this.apiUrl}/${id}`);
  }

  getByApplication(applicationId: string): Observable<ApiResponse<InterviewDto[]>> {
    return this.http.get<ApiResponse<InterviewDto[]>>(`${this.apiUrl}/application/${applicationId}`);
  }

  getMyInterviews(page: number = 0, size: number = 10): Observable<ApiResponse<PageResponse<InterviewDto>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<ApiResponse<PageResponse<InterviewDto>>>(`${this.apiUrl}/my`, { params });
  }

  updateInterview(id: string, request: InterviewRequest): Observable<ApiResponse<InterviewDto>> {
    return this.http.put<ApiResponse<InterviewDto>>(`${this.apiUrl}/${id}`, request);
  }

  addFeedback(id: string, request: InterviewFeedbackRequest): Observable<ApiResponse<InterviewDto>> {
    return this.http.put<ApiResponse<InterviewDto>>(`${this.apiUrl}/${id}/feedback`, request);
  }

  cancelInterview(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
