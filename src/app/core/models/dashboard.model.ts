import { ApplicationDto } from './application.model';

export interface Dashboard {
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  hiredCount: number;
  rejectedCount: number;
  averageTimeToHire: number;
  stageDistribution: Record<string, number>;
  recentApplications: ApplicationDto[];
}
