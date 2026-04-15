export interface InterviewDto {
  id: string;
  applicationId: string;
  jobTitle: string;
  candidateName: string;
  interviewerName: string;
  interviewerEmail?: string;
  scheduledAt: string;
  duration: number;
  interviewType: string;
  location?: string;
  meetingLink?: string;
  status: string;
  feedback?: string;
  interviewRating?: number;
  createdAt: string;
}

export interface InterviewRequest {
  applicationId: string;
  scheduledAt: string;
  duration: number;
  interviewType: string;
  location?: string;
  meetingLink?: string;
  interviewerName?: string;
  interviewerEmail?: string;
}

export interface InterviewFeedbackRequest {
  feedback: string;
  rating: number;
  notes?: string;
}
