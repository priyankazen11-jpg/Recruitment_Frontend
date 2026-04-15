export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  requiredSkills?: string;
  experienceLevel: string;
  status: string;
  deadline?: string;
  recruiterName: string;
  recruiterId: string;
  applicationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface JobRequest {
  title: string;
  department: string;
  location: string;
  employmentType: string;
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  requiredSkills?: string;
  experienceLevel: string;
  deadline?: string;
}
