export interface ApplicationDto {
  id: string;
  jobId: string;
  jobTitle: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  coverLetter?: string;
  resumeUrl?: string;
  stage: string;
  rating?: number;
  notes?: string;
  appliedAt: string;
  updatedAt: string;
}

export interface ApplicationRequest {
  jobId: string;
  coverLetter?: string;
}

export interface ApplicationStageUpdateRequest {
  stage: string;
  notes?: string;
}
