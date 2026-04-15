import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { InputText } from 'primeng/inputtext';
import { AuthService } from '../../../core/services/auth.service';
import { JobService } from '../../../core/services/job.service';
import { Job } from '../../../core/models/job.model';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [TableModule, Button, Tag, InputText, RouterLink, FormsModule],
  styles: `
    .page-hd { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.5rem; }
    .page-hd h1 { margin:0 0 .2rem; font-size:1.5rem; font-weight:700; color:#1e3a8a; }
    .page-hd p  { margin:0; color:#64748b; font-size:.875rem; }
    .page-hd-right { display:flex; align-items:center; gap:.75rem; }
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }
    .empty-wrap { display:flex; flex-direction:column; align-items:center; gap:.5rem; color:#6b7280; }
    .action-row { display:flex; align-items:center; justify-content:center; gap:.25rem; }
    .cell-col { display:flex; flex-direction:column; }
  `,
  template: `
    <div class="page-hd">
      <div>
        <h1>
          @if (authService.isCandidate()) { Browse Jobs }
          @else if (authService.isAdmin()) { All Jobs }
          @else { My Jobs }
        </h1>
        <p>{{ totalRecords() }} jobs found</p>
      </div>

      <div class="page-hd-right">
        @if (authService.isCandidate()) {
          <div class="p-inputgroup">
            <span class="p-inputgroup-addon"><i class="pi pi-search"></i></span>
            <input pInputText type="text" placeholder="Search jobs..." [ngModel]="searchTerm()" (ngModelChange)="onSearch($event)" style="width:16rem;" />
          </div>
        }
        @if (authService.isAdmin() || authService.isRecruiter()) {
          <p-button label="Create Job" icon="pi pi-plus" routerLink="/jobs/create" />
        }
      </div>
    </div>

    @if (loading()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    } @else {
      <p-table
        [value]="jobs()"
        [paginator]="true"
        [rows]="pageSize()"
        [first]="currentPage() * pageSize()"
        [totalRecords]="totalRecords()"
        [lazy]="true"
        (onPage)="onPageChange($event)"
        [rowHover]="true"
        styleClass="p-datatable-sm"
        [showCurrentPageReport]="true"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} jobs"
      >
        <ng-template #header>
          <tr>
            <th pSortableColumn="title">Title</th>
            <th>Department</th>
            <th>Location</th>
            <th>Type</th>
            <th>Experience</th>
            <th>Status</th>
            @if (!authService.isCandidate()) {
              <th>Applications</th>
            }
            <th class="text-center">Actions</th>
          </tr>
        </ng-template>

        <ng-template #body let-job>
          <tr class="cursor-pointer" (click)="onRowClick(job)">
            <td class="font-medium text-gray-800">{{ job.title }}</td>
            <td>{{ job.department }}</td>
            <td><i class="pi pi-map-marker text-xs mr-1"></i>{{ job.location }}</td>
            <td>
              <p-tag [value]="formatEmploymentType(job.employmentType)" severity="info" />
            </td>
            <td>{{ formatExperienceLevel(job.experienceLevel) }}</td>
            <td>
              <p-tag [value]="job.status" [severity]="getStatusSeverity(job.status)" />
            </td>
            @if (!authService.isCandidate()) {
              <td class="text-center">
                <span class="font-semibold">{{ job.applicationCount }}</span>
              </td>
            }
            <td class="text-center" (click)="$event.stopPropagation()">
              <div class="action-row">
                <p-button
                  icon="pi pi-eye"
                  [text]="true"
                  severity="info"
                  pTooltip="View"
                  [routerLink]="['/jobs', job.id]"
                />
                @if (authService.isAdmin() || authService.isRecruiter()) {
                  <p-button
                    icon="pi pi-pencil"
                    [text]="true"
                    severity="secondary"
                    pTooltip="Edit"
                    [routerLink]="['/jobs/edit', job.id]"
                  />
                  @if (job.status === 'DRAFT') {
                    <p-button
                      icon="pi pi-send"
                      [text]="true"
                      severity="success"
                      pTooltip="Publish"
                      (onClick)="onPublish(job)"
                    />
                  }
                  @if (job.status === 'PUBLISHED') {
                    <p-button
                      icon="pi pi-ban"
                      [text]="true"
                      severity="warn"
                      pTooltip="Unpublish"
                      (onClick)="onUnpublish(job)"
                    />
                  }
                  <p-button
                    icon="pi pi-trash"
                    [text]="true"
                    severity="danger"
                    pTooltip="Delete"
                    (onClick)="onDelete(job)"
                  />
                }
              </div>
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td [attr.colspan]="authService.isCandidate() ? 7 : 8" class="text-center py-12">
              <div class="empty-wrap">
                <i class="pi pi-briefcase" style="font-size:2.25rem;"></i>
                <p class="text-lg font-medium">No jobs found</p>
                @if (authService.isCandidate() && searchTerm()) {
                  <p class="text-sm">Try adjusting your search criteria</p>
                }
                @if (authService.isRecruiter()) {
                  <p-button label="Create Your First Job" icon="pi pi-plus" routerLink="/jobs/create" />
                }
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    }
  `,
})
export class JobListComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly jobService = inject(JobService);
  private readonly router = inject(Router);

  jobs = signal<Job[]>([]);
  loading = signal(true);
  searchTerm = signal('');
  currentPage = signal(0);
  pageSize = signal(10);
  totalRecords = signal(0);

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.loading.set(true);

    if (this.authService.isCandidate()) {
      this.jobService.getPublishedJobs(this.currentPage(), this.pageSize(), this.searchTerm() || undefined)
        .subscribe({
          next: (res) => {
            if (res.success) {
              this.jobs.set(res.data.content);
              this.totalRecords.set(res.data.totalElements);
            }
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
    } else if (this.authService.isAdmin()) {
      this.jobService.getAllJobs(this.currentPage(), this.pageSize())
        .subscribe({
          next: (res) => {
            if (res.success) {
              this.jobs.set(res.data.content);
              this.totalRecords.set(res.data.totalElements);
            }
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
    } else {
      this.jobService.getMyJobs(this.currentPage(), this.pageSize())
        .subscribe({
          next: (res) => {
            if (res.success) {
              this.jobs.set(res.data.content);
              this.totalRecords.set(res.data.totalElements);
            }
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
    }
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(0);
      this.loadJobs();
    }, 400);
  }

  onPageChange(event: any): void {
    const size = event.rows ?? this.pageSize();
    const page = event.page ?? Math.floor((event.first ?? 0) / size);
    if (page === this.currentPage() && size === this.pageSize() && this.jobs().length > 0) {
      return;
    }
    this.currentPage.set(page);
    this.pageSize.set(size);
    this.loadJobs();
  }

  onRowClick(job: Job): void {
    this.router.navigate(['/jobs', job.id]);
  }

  onPublish(job: Job): void {
    this.jobService.publishJob(job.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadJobs();
        }
      },
    });
  }

  onUnpublish(job: Job): void {
    this.jobService.unpublishJob(job.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadJobs();
        }
      },
    });
  }

  onDelete(job: Job): void {
    if (confirm(`Are you sure you want to delete "${job.title}"?`)) {
      this.jobService.deleteJob(job.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.loadJobs();
          }
        },
      });
    }
  }

  formatEmploymentType(type: string): string {
    return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  formatExperienceLevel(level: string): string {
    return level.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary'> = {
      PUBLISHED: 'success',
      DRAFT: 'secondary',
      CLOSED: 'danger',
      ARCHIVED: 'warn',
    };
    return map[status] ?? 'info';
  }
}
