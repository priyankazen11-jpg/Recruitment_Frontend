import { Component, inject, OnDestroy, OnInit, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Toast } from 'primeng/toast';
import { Select } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { ApplicationService } from '../../core/services/application.service';
import { ApplicationDto } from '../../core/models/application.model';
import { JobService } from '../../core/services/job.service';
import { Job } from '../../core/models/job.model';

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

const PIPELINE_STAGES = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'HIRED'];

@Component({
  selector: 'app-pipeline',
  standalone: true,
  providers: [MessageService],
  imports: [Button, Toast, DatePipe, Select, FormsModule],
  styles: `
    .page-hd { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.5rem; }
    .page-hd h1 { margin:0 0 .15rem; font-size:1.5rem; font-weight:700; color:#1e3a8a; }
    .page-hd p  { margin:0; color:#64748b; font-size:.875rem; }
    .page-hd-right { display:flex; align-items:center; gap:.75rem; }
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }

    /* Kanban board */
    .kanban-board { display:flex; gap:1rem; overflow-x:auto; padding-bottom:1.5rem; min-height:600px; }
    .kanban-col { display:flex; flex-direction:column; border-radius:.75rem; background:#f9fafb; border:1px solid #e5e7eb; flex-shrink:0; transition:border-color .15s, background .15s; min-width:280px; width:280px; }
    .kanban-col.drop-hover { background:rgba(37,99,235,.04); border-color:#2563eb; }
    .col-header { display:flex; align-items:center; justify-content:space-between; padding:.75rem 1rem; border-bottom:1px solid #e5e7eb; border-radius:.75rem .75rem 0 0; }
    .col-header-left { display:flex; align-items:center; gap:.5rem; }
    .col-dot { width:.625rem; height:.625rem; border-radius:50%; }
    .col-dot.applied { background:#3b82f6; }
    .col-dot.screening { background:#f59e0b; }
    .col-dot.interview { background:#a855f7; }
    .col-dot.offer { background:#10b981; }
    .col-dot.hired { background:#22c55e; }
    .col-header .applied-bg { background:#eff6ff; }
    .col-header .screening-bg { background:#fffbeb; }
    .col-header .interview-bg { background:#faf5ff; }
    .col-header .offer-bg { background:#ecfdf5; }
    .col-header .hired-bg { background:#f0fdf4; }
    .col-title { font-size:.875rem; font-weight:600; color:#374151; }
    .col-count { display:inline-flex; align-items:center; justify-content:center; width:1.5rem; height:1.5rem; border-radius:50%; font-size:.72rem; font-weight:700; color:white; }
    .col-count.applied { background:#3b82f6; }
    .col-count.screening { background:#f59e0b; }
    .col-count.interview { background:#a855f7; }
    .col-count.offer { background:#10b981; }
    .col-count.hired { background:#22c55e; }
    .cards-container { display:flex; flex-direction:column; gap:.75rem; padding:.75rem; flex:1; overflow-y:auto; max-height:560px; }
    .app-card { background:white; border-radius:.5rem; border:1px solid #e5e7eb; padding:1rem; cursor:pointer; box-shadow:0 1px 2px rgba(0,0,0,.05); transition:box-shadow .15s; user-select:none; }
    .app-card:hover { box-shadow:0 4px 8px rgba(0,0,0,.08); }
    .app-card.dragging { opacity:.5; outline:2px solid #2563eb; }
    .card-top { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:.75rem; }
    .card-user { display:flex; align-items:center; gap:.5rem; min-width:0; }
    .avatar { width:2rem; height:2rem; border-radius:50%; display:flex; align-items:center; justify-content:center; color:white; font-size:.72rem; font-weight:700; flex-shrink:0; }
    .avatar.applied { background:#3b82f6; }
    .avatar.screening { background:#f59e0b; }
    .avatar.interview { background:#a855f7; }
    .avatar.offer { background:#10b981; }
    .avatar.hired { background:#22c55e; }
    .user-info { min-width:0; }
    .user-name { font-size:.875rem; font-weight:600; color:#1f2937; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .user-email { font-size:.72rem; color:#6b7280; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .drag-icon { color:#d1d5db; font-size:.875rem; flex-shrink:0; }
    .rating-dots { display:flex; align-items:center; gap:.125rem; margin-bottom:.75rem; }
    .rating-dot { width:.5rem; height:.5rem; border-radius:50%; }
    .rating-dot.filled { background:#facc15; }
    .rating-dot.empty  { background:#e5e7eb; }
    .rating-label { font-size:.7rem; color:#9ca3af; margin-left:.25rem; }
    .card-date { display:flex; align-items:center; gap:.375rem; font-size:.72rem; color:#9ca3af; }
    .empty-col { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:2.5rem 1rem; color:#d1d5db; border:2px dashed #e5e7eb; border-radius:.5rem; }
    .empty-col i { font-size:1.875rem; margin-bottom:.5rem; }
    .empty-col p { font-size:.72rem; margin:0; }
    .job-picker { display:flex; align-items:center; gap:1rem; background:white; border:1px solid #e2e8f0; border-radius:.75rem; padding:1rem 1.25rem; margin-bottom:1.5rem; flex-wrap:wrap; }
    .job-picker label { font-size:.875rem; font-weight:600; color:#374151; white-space:nowrap; }
    .no-job-state { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:400px; gap:1rem; color:#6b7280; text-align:center; }
    .no-job-state i { font-size:3rem; color:#d1d5db; }
    .no-job-state h2 { margin:0; font-size:1.25rem; font-weight:600; color:#374151; }
    .no-job-state p { margin:0; font-size:.875rem; }
  `,
  template: `
    <p-toast />

    <!-- Page Header -->
    <div class="page-hd">
      <div>
        <h1>Hiring Pipeline</h1>
        <p>{{ jobId() ? selectedJobTitle() : 'Drag candidates between stages' }}</p>
      </div>
      <div class="page-hd-right">
        @if (jobId()) {
          <p-button label="View Applications" icon="pi pi-list" severity="secondary" [outlined]="true" (onClick)="router.navigate(['/applications'], { queryParams: { jobId: jobId() } })" />
        }
        <p-button label="Back to Jobs" icon="pi pi-arrow-left" [text]="true" severity="secondary" (onClick)="router.navigate(['/jobs'])" />
      </div>
    </div>

    <!-- Job picker (shown when no jobId in URL) -->
    <div class="job-picker">
      <label>Select Job:</label>
      <p-select
        [options]="jobOptions()"
        [(ngModel)]="selectedJobId"
        optionLabel="label"
        optionValue="value"
        placeholder="Choose a job to view its pipeline"
        [style]="{'min-width':'20rem'}"
        (onChange)="onJobSelect($event.value)"
      />
    </div>

    @if (loading()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    } @else if (!jobId()) {
      <div class="no-job-state">
        <i class="pi pi-filter"></i>
        <h2>Select a Job</h2>
        <p>Choose a job from the dropdown above to view its hiring pipeline.</p>
      </div>
    } @else {
      <div class="kanban-board">
        @for (stage of stages; track stage) {
          <div
            class="kanban-col"
            (dragover)="onDragOver($event)"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event, stage)"
          >
            <!-- Column Header -->
            <div class="col-header" [style.background]="getColHeaderBg(stage)">
              <div class="col-header-left">
                <div class="col-dot" [class]="stage.toLowerCase()"></div>
                <span class="col-title">{{ formatStage(stage) }}</span>
              </div>
              <span class="col-count" [class]="stage.toLowerCase()">{{ getColumnApplications(stage).length }}</span>
            </div>

            <!-- Cards -->
            <div class="cards-container">
              @for (app of getColumnApplications(stage); track app.id) {
                <div
                  class="app-card"
                  [class.dragging]="draggingId() === app.id"
                  draggable="true"
                  (dragstart)="onDragStart($event, app)"
                  (dragend)="onDragEnd()"
                  (click)="navigateToApplication(app.id)"
                >
                  <div class="card-top">
                    <div class="card-user">
                      <div class="avatar" [class]="stage.toLowerCase()">{{ getInitials(app.candidateName) }}</div>
                      <div class="user-info">
                        <div class="user-name">{{ app.candidateName }}</div>
                        <div class="user-email">{{ app.candidateEmail }}</div>
                      </div>
                    </div>
                    <i class="pi pi-grip-vertical drag-icon"></i>
                  </div>

                  @if (app.rating) {
                    <div class="rating-dots">
                      @for (dot of getRatingDots(app.rating); track $index) {
                        <div class="rating-dot" [class.filled]="dot" [class.empty]="!dot"></div>
                      }
                      <span class="rating-label">{{ app.rating }}/5</span>
                    </div>
                  }

                  <div class="card-date">
                    <i class="pi pi-clock" style="font-size:.65rem;"></i>
                    <span>{{ app.appliedAt | date:'MMM d, y' }}</span>
                  </div>
                </div>
              }

              @if (getColumnApplications(stage).length === 0) {
                <div class="empty-col">
                  <i class="pi pi-inbox"></i>
                  <p>Drop candidates here</p>
                </div>
              }
            </div>
          </div>
        }
      </div>
    }
  `,
})

export class PipelineComponent implements OnInit, OnDestroy {
  readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly applicationService = inject(ApplicationService);
  private readonly jobService = inject(JobService);
  private readonly messageService = inject(MessageService);

  applications = signal<ApplicationDto[]>([]);
  jobs = signal<Job[]>([]);
  loading = signal(false);
  draggingId = signal<string | null>(null);
  jobId = signal<string | null>(null);
  selectedJobId: string | null = null;
  private readonly routeSub = new Subscription();

  readonly stages = PIPELINE_STAGES;

  jobOptions = computed(() =>
    this.jobs().map(j => ({ label: j.title, value: j.id }))
  );

  selectedJobTitle = computed(() => {
    const job = this.jobs().find(j => j.id === this.jobId());
    return job ? job.title : '';
  });

  ngOnInit(): void {
    this.loadJobs();
    this.routeSub.add(
      this.route.paramMap.subscribe(params => {
        const jid = params.get('jobId');
        this.jobId.set(jid);
        this.selectedJobId = jid;
        if (jid) {
          this.loadApplications(jid);
        } else {
          this.applications.set([]);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.routeSub.unsubscribe();
  }

  loadJobs(): void {
    this.jobService.getMyJobs(0, 100).subscribe({
      next: (res) => { if (res.success) this.jobs.set(res.data.content); },
      error: () => {}
    });
  }

  onJobSelect(jobId: string): void {
    if (jobId) {
      this.selectedJobId = jobId;
      this.router.navigate(['/pipeline', jobId]);
    }
  }

  loadApplications(jobId: string): void {
    this.loading.set(true);
    this.applicationService.getApplicationsByJob(jobId, 0, 200).subscribe({
      next: (res) => {
        if (res.success) {
          this.applications.set(res.data.content);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getColumnApplications(stage: string): ApplicationDto[] {
    return this.applications().filter(a => a.stage === stage);
  }

  // Drag-and-drop handlers
  onDragStart(event: DragEvent, app: ApplicationDto): void {
    this.draggingId.set(app.id);
    event.dataTransfer?.setData('applicationId', app.id);
    event.dataTransfer?.setData('fromStage', app.stage);
  }

  onDragEnd(): void {
    this.draggingId.set(null);
    // Remove all drop-target highlights
    document.querySelectorAll('.drop-target-active').forEach(el => {
      el.classList.remove('drop-target-active', 'bg-primary/5', 'border-primary');
    });
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    const target = (event.currentTarget as HTMLElement);
    target.classList.add('bg-primary/5', 'border-primary');
  }

  onDragLeave(event: DragEvent): void {
    const target = (event.currentTarget as HTMLElement);
    target.classList.remove('bg-primary/5', 'border-primary');
  }

  onDrop(event: DragEvent, targetStage: string): void {
    event.preventDefault();
    const target = (event.currentTarget as HTMLElement);
    target.classList.remove('bg-primary/5', 'border-primary');

    const applicationId = event.dataTransfer?.getData('applicationId');
    const fromStage = event.dataTransfer?.getData('fromStage');

    if (!applicationId || fromStage === targetStage) {
      this.draggingId.set(null);
      return;
    }

    // Optimistic update
    this.applications.update(apps =>
      apps.map(a => a.id === applicationId ? { ...a, stage: targetStage } : a)
    );
    this.draggingId.set(null);

    this.applicationService.updateStage(applicationId, { stage: targetStage }).subscribe({
      next: (res) => {
        if (res.success) {
          this.applications.update(apps =>
            apps.map(a => a.id === applicationId ? res.data : a)
          );
          this.messageService.add({
            severity: 'success',
            summary: 'Stage Updated',
            detail: `Moved to ${this.formatStage(targetStage)}`,
          });
        }
      },
      error: () => {
        // Rollback on error
        this.applications.update(apps =>
          apps.map(a => a.id === applicationId ? { ...a, stage: fromStage! } : a)
        );
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update stage',
        });
      },
    });
  }

  navigateToApplication(id: string): void {
    this.router.navigate(['/applications', id]);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  getRatingDots(rating: number): boolean[] {
    return Array.from({ length: 5 }, (_, i) => i < rating);
  }

  formatStage(stage: string): string {
    return stage.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  getColHeaderBg(stage: string): string {
    const map: Record<string, string> = {
      APPLIED: '#eff6ff', SCREENING: '#fffbeb', INTERVIEW: '#faf5ff', OFFER: '#ecfdf5', HIRED: '#f0fdf4',
    };
    return map[stage] ?? '#f9fafb';
  }

  getStageSeverity(stage: string): TagSeverity {
    const map: Record<string, TagSeverity> = {
      APPLIED: 'info',
      SCREENING: 'warn',
      INTERVIEW: 'contrast',
      OFFER: 'success',
      HIRED: 'success',
    };
    return map[stage] ?? 'info';
  }
}
