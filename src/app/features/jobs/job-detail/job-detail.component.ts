import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { Chip } from 'primeng/chip';
import { Dialog } from 'primeng/dialog';
import { Textarea } from 'primeng/textarea';
import { AuthService } from '../../../core/services/auth.service';
import { JobService } from '../../../core/services/job.service';
import { ApplicationService } from '../../../core/services/application.service';
import { Job } from '../../../core/models/job.model';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [Card, Button, Tag, Chip, Dialog, Textarea, DatePipe, CurrencyPipe, RouterLink, FormsModule],
  styles: `
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }
    .page-hd { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.5rem; }
    .action-bar { display:flex; align-items:center; gap:.5rem; flex-wrap:wrap; }
    .job-header-body { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; flex-wrap:wrap; }
    .job-header-main { flex:1; }
    .job-title-row { display:flex; align-items:center; gap:.75rem; margin-bottom:.5rem; }
    .job-title-row h1 { margin:0; font-size:1.5rem; font-weight:700; color:#1f2937; }
    .meta-grid { display:grid; grid-template-columns:repeat(4, 1fr); gap:1rem; margin-top:1rem; }
    @media (max-width:640px) { .meta-grid { grid-template-columns:repeat(2,1fr); } }
    .meta-item { display:flex; align-items:center; gap:.5rem; }
    .meta-item i { color:#9ca3af; font-size:.875rem; }
    .meta-label { font-size:.7rem; color:#6b7280; margin:0 0 .1rem; }
    .meta-value { font-size:.875rem; font-weight:500; color:#1f2937; margin:0; }
    .stats-box { display:flex; flex-direction:column; align-items:center; padding:1rem; background:#f9fafb; border-radius:.5rem; min-width:100px; }
    .stats-box .num { font-size:1.875rem; font-weight:700; color:#2563eb; margin:0; }
    .stats-box .lbl { font-size:.8rem; color:#6b7280; margin:0; }
    .content-grid { display:grid; grid-template-columns:1fr; gap:1.5rem; }
    @media (min-width:1024px) { .content-grid { grid-template-columns:2fr 1fr; } }
    .main-col { display:flex; flex-direction:column; gap:1.5rem; }
    .side-col { display:flex; flex-direction:column; gap:1.5rem; }
    .description-body { color:#374151; white-space:pre-line; font-size:.875rem; line-height:1.7; }
    .skills-wrap { display:flex; flex-wrap:wrap; gap:.5rem; }
    .comp-row { display:flex; align-items:center; gap:.5rem; }
    .comp-row i { color:#16a34a; }
    .comp-amount { font-size:1.1rem; font-weight:600; color:#1f2937; }
    .comp-period { font-size:.8rem; color:#6b7280; margin:.2rem 0 0; }
    .dl-row { display:flex; align-items:center; gap:.5rem; font-size:.875rem; font-weight:500; }
    .dl-row i { color:#ef4444; }
    .posted-row { display:flex; align-items:center; gap:.5rem; font-size:.875rem; }

    /* Apply dialog */
    :host ::ng-deep .p-dialog .apply-form { display:flex; flex-direction:column; gap:1rem; padding:.5rem 0; }
    :host ::ng-deep .p-dialog .apply-form .field-group { display:flex; flex-direction:column; gap:.3rem; }
    :host ::ng-deep .p-dialog .apply-form label { font-size:.82rem; font-weight:600; color:#334155; }
    :host ::ng-deep .p-dialog .apply-form .file-info { font-size:.72rem; color:#6b7280; margin:.2rem 0 0; }

    /* File input */
    input[type="file"] { display:block; width:100%; font-size:.8rem; color:#6b7280; }
    input[type="file"]::file-selector-button {
      margin-right:1rem; padding:.35rem 1rem; border-radius:.5rem; border:none;
      background:#eff6ff; color:#2563eb; font-size:.8rem; font-weight:600; cursor:pointer;
    }
    input[type="file"]::file-selector-button:hover { background:#dbeafe; }

    .empty-state { display:flex; flex-direction:column; align-items:center; justify-content:center; height:16rem; color:#6b7280; gap:.5rem; }
    .empty-state i { font-size:2.25rem; }
  `,
  template: `
    @if (loading()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    } @else if (job()) {
      <!-- Back Button + Actions Bar -->
      <div class="page-hd">
        <p-button label="Back to Jobs" icon="pi pi-arrow-left" [text]="true" severity="secondary" routerLink="/jobs" />
        <div class="action-bar">
          @if (authService.isCandidate()) {
            <p-button label="Apply Now" icon="pi pi-send" (onClick)="showApplyDialog.set(true)" [disabled]="hasApplied() || job()!.status !== 'PUBLISHED'" />
            @if (hasApplied()) { <p-tag value="Already Applied" severity="info" /> }
          }
          @if (authService.isAdmin() || authService.isRecruiter()) {
            <p-button label="View Applicants" icon="pi pi-users" severity="secondary" [routerLink]="['/applications']" [queryParams]="{ jobId: job()!.id }" />
            <p-button label="Edit" icon="pi pi-pencil" severity="secondary" [routerLink]="['/jobs/edit', job()!.id]" />
            @if (job()!.status === 'DRAFT') {
              <p-button label="Publish" icon="pi pi-send" severity="success" (onClick)="onPublish()" />
            }
            @if (job()!.status === 'PUBLISHED') {
              <p-button label="Unpublish" icon="pi pi-ban" severity="warn" (onClick)="onUnpublish()" />
              <p-button label="Close" icon="pi pi-times" severity="danger" (onClick)="onClose()" />
            }
          }
        </div>
      </div>

      <!-- Job Header -->
      <p-card styleClass="mb-6">
        <div class="job-header-body">
          <div class="job-header-main">
            <div class="job-title-row">
              <h1>{{ job()!.title }}</h1>
              <p-tag [value]="job()!.status" [severity]="getStatusSeverity(job()!.status)" />
            </div>
            <p style="color:#6b7280;margin:0 0 1rem;">Posted by {{ job()!.recruiterName }}</p>

            <div class="meta-grid">
              <div class="meta-item">
                <i class="pi pi-building"></i>
                <div>
                  <p class="meta-label">Department</p>
                  <p class="meta-value">{{ job()!.department }}</p>
                </div>
              </div>
              <div class="meta-item">
                <i class="pi pi-map-marker"></i>
                <div>
                  <p class="meta-label">Location</p>
                  <p class="meta-value">{{ job()!.location }}</p>
                </div>
              </div>
              <div class="meta-item">
                <i class="pi pi-clock"></i>
                <div>
                  <p class="meta-label">Type</p>
                  <p class="meta-value">{{ formatEmploymentType(job()!.employmentType) }}</p>
                </div>
              </div>
              <div class="meta-item">
                <i class="pi pi-star"></i>
                <div>
                  <p class="meta-label">Experience</p>
                  <p class="meta-value">{{ formatExperienceLevel(job()!.experienceLevel) }}</p>
                </div>
              </div>
            </div>
          </div>

          @if (!authService.isCandidate()) {
            <div class="stats-box">
              <p class="num">{{ job()!.applicationCount }}</p>
              <p class="lbl">Applications</p>
            </div>
          }
        </div>
      </p-card>

      <div class="content-grid">
        <!-- Main Content -->
        <div class="main-col">
          <p-card header="Job Description">
            <div class="description-body">{{ job()!.description }}</div>
          </p-card>

          @if (job()!.requiredSkills) {
            <p-card header="Required Skills">
              <div class="skills-wrap">
                @for (skill of getSkills(job()!.requiredSkills || ''); track skill) {
                  <p-chip [label]="skill" />
                }
              </div>
            </p-card>
          }
        </div>

        <!-- Sidebar -->
        <div class="side-col">
          <p-card header="Compensation">
            @if (job()!.salaryMin || job()!.salaryMax) {
              <div class="comp-row">
                <i class="pi pi-dollar"></i>
                <span class="comp-amount">
                  @if (job()!.salaryMin && job()!.salaryMax) {
                    {{ job()!.salaryMin | currency:'USD':'symbol':'1.0-0' }} – {{ job()!.salaryMax | currency:'USD':'symbol':'1.0-0' }}
                  } @else if (job()!.salaryMin) {
                    From {{ job()!.salaryMin | currency:'USD':'symbol':'1.0-0' }}
                  } @else {
                    Up to {{ job()!.salaryMax | currency:'USD':'symbol':'1.0-0' }}
                  }
                </span>
              </div>
              <p class="comp-period">Per annum</p>
            } @else {
              <p style="color:#6b7280;">Not specified</p>
            }
          </p-card>

          <p-card header="Application Deadline">
            @if (job()!.deadline) {
              <div class="dl-row">
                <i class="pi pi-calendar"></i>
                <span>{{ job()!.deadline | date:'longDate' }}</span>
              </div>
            } @else {
              <p style="color:#6b7280;">No deadline</p>
            }
          </p-card>

          <p-card header="Posted">
            <div class="posted-row">
              <i class="pi pi-clock" style="color:#9ca3af;"></i>
              <span>{{ job()!.createdAt | date:'longDate' }}</span>
            </div>
          </p-card>
        </div>
      </div>

      <!-- Apply Dialog -->
      <p-dialog
        header="Apply for {{ job()!.title }}"
        [(visible)]="showApplyDialog"
        [modal]="true"
        [style]="{ width: '500px' }"
        [draggable]="false"
      >
        <div class="apply-form">
          <div class="field-group">
            <label>Cover Letter</label>
            <textarea pTextarea [(ngModel)]="coverLetter" [rows]="6" placeholder="Tell us why you're a great fit for this role..."></textarea>
          </div>
          <div class="field-group">
            <label>Resume (PDF)</label>
            <input type="file" accept=".pdf,.doc,.docx" (change)="onFileSelect($event)" />
            @if (selectedFile()) {
              <p class="file-info">Selected: {{ selectedFile()!.name }}</p>
            }
          </div>
        </div>
        <ng-template #footer>
          <p-button label="Cancel" [text]="true" severity="secondary" (onClick)="showApplyDialog.set(false)" />
          <p-button label="Submit Application" icon="pi pi-send" [loading]="submitting()" (onClick)="onSubmitApplication()" />
        </ng-template>
      </p-dialog>
    } @else {
      <div class="empty-state">
        <i class="pi pi-exclamation-circle"></i>
        <p>Job not found</p>
        <p-button label="Back to Jobs" icon="pi pi-arrow-left" [text]="true" routerLink="/jobs" />
      </div>
    }
  `,
})
export class JobDetailComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly jobService = inject(JobService);
  private readonly applicationService = inject(ApplicationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  loading = signal(true);
  job = signal<Job | null>(null);
  hasApplied = signal(false);
  showApplyDialog = signal(false);
  submitting = signal(false);
  coverLetter = '';
  selectedFile = signal<File | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadJob(id);
    } else {
      this.loading.set(false);
    }
  }

  private loadJob(id: string): void {
    this.jobService.getJobById(id).subscribe({
      next: (res) => {
        if (res.success) {
          this.job.set(res.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    // Check if candidate has already applied
    if (this.authService.isCandidate()) {
      this.applicationService.getMyApplications(0, 100).subscribe({
        next: (res) => {
          if (res.success) {
            const applied = res.data.content.some(a => a.jobId === id);
            this.hasApplied.set(applied);
          }
        },
      });
    }
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile.set(input.files[0]);
    }
  }

  onSubmitApplication(): void {
    const job = this.job();
    if (!job) return;

    this.submitting.set(true);
    this.applicationService.apply(
      { jobId: job.id, coverLetter: this.coverLetter || undefined },
      this.selectedFile() ?? undefined
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.hasApplied.set(true);
          this.showApplyDialog.set(false);
          this.coverLetter = '';
          this.selectedFile.set(null);
        }
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false),
    });
  }

  onPublish(): void {
    const job = this.job();
    if (!job) return;
    this.jobService.publishJob(job.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.job.update(current => current ? { ...current, status: 'PUBLISHED' } : current);
        }
      },
    });
  }

  onUnpublish(): void {
    const job = this.job();
    if (!job) return;
    this.jobService.unpublishJob(job.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.job.update(current => current ? { ...current, status: 'DRAFT' } : current);
        }
      },
    });
  }

  onClose(): void {
    const job = this.job();
    if (!job) return;
    this.jobService.closeJob(job.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.job.update(current => current ? { ...current, status: 'CLOSED' } : current);
        }
      },
    });
  }

  getSkills(skills: string): string[] {
    return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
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
