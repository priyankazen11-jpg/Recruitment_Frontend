export interface CandidateProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  headline?: string;
  summary?: string;
  skills?: string;
  currentCompany?: string;
  currentTitle?: string;
  city?: string;
  state?: string;
  country?: string;
  experienceYears?: number;
  resumeUrl?: string;
  resumePath?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  educations: Education[];
  experiences: Experience[];
  createdAt: string;
  updatedAt: string;
}

export interface CandidateProfileUpdateRequest {
  headline?: string;
  summary?: string;
  skills?: string;
  currentCompany?: string;
  currentTitle?: string;
  city?: string;
  state?: string;
  country?: string;
  experienceYears?: number;
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  phone?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  description?: string;
}

export interface EducationRequest {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  description?: string;
}

export interface Experience {
  id: string;
  company: string;
  title: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
}

export interface ExperienceRequest {
  company: string;
  title: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
}
