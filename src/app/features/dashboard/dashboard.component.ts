import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Card } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Button } from 'primeng/button';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { ApplicationService } from '../../core/services/application.service';
import { Dashboard } from '../../core/models/dashboard.model';
import { ApplicationDto } from '../../core/models/application.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [Card, TableModule, Tag, Button, DatePipe, RouterLink],
  template: `
    @if (loading()) {
      <div class="loading-state">
        <i class="pi pi-spin pi-spinner"></i>
        <p>Loading dashboard…</p>
      </div>
    } @else {

      @if (authService.isCandidate()) {
        <!-- ── Candidate Dashboard ──────────────────────────────── -->
        <div class="page-header">
          <div>
            <h1>My Dashboard</h1>
            <p>Track your job applications and interviews</p>
          </div>
          <a routerLink="/jobs">
            <p-button label="Browse Jobs" icon="pi pi-search" />
          </a>
        </div>

        <div class="stats-grid stats-3">
          <div class="stat-card blue">
            <div class="stat-icon"><i class="pi pi-file"></i></div>
            <div class="stat-body">
              <span class="stat-label">My Applications</span>
              <span class="stat-value">{{ candidateApplications().length }}</span>
            </div>
          </div>
          <div class="stat-card green">
            <div class="stat-icon"><i class="pi pi-spin pi-refresh"></i></div>
            <div class="stat-body">
              <span class="stat-label">In Progress</span>
              <span class="stat-value">{{ candidateInProgress() }}</span>
            </div>
          </div>
          <div class="stat-card purple">
            <div class="stat-icon"><i class="pi pi-calendar"></i></div>
            <div class="stat-body">
              <span class="stat-label">Interviews</span>
              <span class="stat-value">{{ candidateInterviews() }}</span>
            </div>
          </div>
        </div>

        <p-card styleClass="dash-card mb-card">
          <ng-template #header>
            <div class="card-head">
              <span class="card-title">Application Status</span>
            </div>
          </ng-template>
          <div class="status-chips">
            @for (entry of candidateStatusSummary(); track entry.stage) {
              <div class="status-chip">
                <span class="chip-label">{{ formatStage(entry.stage) }}</span>
                <p-tag [value]="entry.count.toString()" [severity]="getStageSeverity(entry.stage)" />
              </div>
            } @empty {
              <p class="empty-text">No applications yet</p>
            }
          </div>
        </p-card>

        <p-card>
          <ng-template #header>
            <div class="card-head">
              <span class="card-title">Recent Applications</span>
            </div>
          </ng-template>
          <p-table [value]="candidateApplications()" [rows]="8" [paginator]="candidateApplications().length > 8"
                   styleClass="p-datatable-sm" [rowHover]="true">
            <ng-template #header>
              <tr>
                <th>Job Title</th>
                <th>Stage</th>
                <th>Applied</th>
              </tr>
            </ng-template>
            <ng-template #body let-app>
              <tr>
                <td><a [routerLink]="['/jobs', app.jobId]" class="table-link">{{ app.jobTitle }}</a></td>
                <td><p-tag [value]="formatStage(app.stage)" [severity]="getStageSeverity(app.stage)" /></td>
                <td>{{ app.appliedAt | date:'mediumDate' }}</td>
              </tr>
            </ng-template>
            <ng-template #emptymessage>
              <tr><td colspan="3"><div class="empty-state"><i class="pi pi-inbox"></i><span>No applications yet. <a routerLink="/jobs">Browse jobs</a></span></div></td></tr>
            </ng-template>
          </p-table>
        </p-card>

      } @else {
        <!-- ── Admin / Recruiter Dashboard ──────────────────────── -->
        <div class="page-header">
          <div>
            <h1>Dashboard</h1>
            <p>Recruitment overview and live statistics</p>
          </div>
          <span class="refresh-hint"><i class="pi pi-clock"></i> Updated just now</span>
        </div>

        <!-- Stat cards -->
        <div class="stats-grid stats-4">
          <div class="stat-card blue">
            <div class="stat-icon"><i class="pi pi-briefcase"></i></div>
            <div class="stat-body">
              <span class="stat-label">Total Jobs</span>
              <span class="stat-value">{{ dashboard()?.totalJobs ?? 0 }}</span>
            </div>
            <i class="pi pi-briefcase stat-bg-icon"></i>
          </div>
          <div class="stat-card green">
            <div class="stat-icon"><i class="pi pi-check-circle"></i></div>
            <div class="stat-body">
              <span class="stat-label">Active Jobs</span>
              <span class="stat-value">{{ dashboard()?.activeJobs ?? 0 }}</span>
            </div>
            <i class="pi pi-check-circle stat-bg-icon"></i>
          </div>
          <div class="stat-card orange">
            <div class="stat-icon"><i class="pi pi-users"></i></div>
            <div class="stat-body">
              <span class="stat-label">Applications</span>
              <span class="stat-value">{{ dashboard()?.totalApplications ?? 0 }}</span>
            </div>
            <i class="pi pi-users stat-bg-icon"></i>
          </div>
          <div class="stat-card purple">
            <div class="stat-icon"><i class="pi pi-star"></i></div>
            <div class="stat-body">
              <span class="stat-label">Hired</span>
              <span class="stat-value">{{ dashboard()?.hiredCount ?? 0 }}</span>
            </div>
            <i class="pi pi-star stat-bg-icon"></i>
          </div>
        </div>

        <!-- Bottom grid: stage chart + recent apps -->
        <div class="bottom-grid">

          <!-- Stage Distribution -->
          <p-card styleClass="dash-card">
            <ng-template #header>
              <div class="card-head">
                <span class="card-title"><i class="pi pi-chart-bar"></i> Stage Distribution</span>
              </div>
            </ng-template>
            <div class="stage-list">
              @for (entry of stageDistribution(); track entry.stage) {
                <div class="stage-row">
                  <span class="stage-name">{{ formatStage(entry.stage) }}</span>
                  <div class="stage-bar-wrap">
                    <div class="stage-bar-fill"
                         [style.width.%]="getStagePercentage(entry.count)"
                         [style.background]="getStageColor(entry.stage)">
                    </div>
                  </div>
                  <span class="stage-count">{{ entry.count }}</span>
                </div>
              } @empty {
                <div class="empty-state"><i class="pi pi-inbox"></i><span>No data yet</span></div>
              }
            </div>
          </p-card>

          <!-- Recent Applications -->
          <p-card styleClass="dash-card">
            <ng-template #header>
              <div class="card-head">
                <span class="card-title"><i class="pi pi-clock"></i> Recent Applications</span>
                <a routerLink="/applications" class="card-link">View all</a>
              </div>
            </ng-template>
            <p-table [value]="recentApplications()" [rows]="6" styleClass="p-datatable-sm" [rowHover]="true">
              <ng-template #header>
                <tr>
                  <th>Candidate</th>
                  <th>Job</th>
                  <th>Stage</th>
                  <th>Date</th>
                </tr>
              </ng-template>
              <ng-template #body let-app>
                <tr>
                  <td><span class="font-medium">{{ app.candidateName }}</span></td>
                  <td>{{ app.jobTitle }}</td>
                  <td><p-tag [value]="formatStage(app.stage)" [severity]="getStageSeverity(app.stage)" /></td>
                  <td>{{ app.appliedAt | date:'MMM d' }}</td>
                </tr>
              </ng-template>
              <ng-template #emptymessage>
                <tr><td colspan="4"><div class="empty-state"><i class="pi pi-inbox"></i><span>No recent applications</span></div></td></tr>
              </ng-template>
            </p-table>
          </p-card>

        </div>
      }
    }
  `,
  styles: `
    :host { display: block; }

    /* ── Loading ─────────────────────────────────────────────── */
    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 60vh;
      gap: 1rem;
      color: #2563eb;
    }
    .loading-state i  { font-size: 2.5rem; }
    .loading-state p  { font-size: 1rem; color: #64748b; }

    /* ── Page header ─────────────────────────────────────────── */
    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 1.75rem;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .page-header h1 {
      margin: 0 0 .25rem;
      font-size: 1.65rem;
      font-weight: 700;
      color: #1e3a8a;
    }
    .page-header p {
      margin: 0;
      color: #64748b;
      font-size: .9rem;
    }
    .refresh-hint {
      display: flex;
      align-items: center;
      gap: .4rem;
      font-size: .8rem;
      color: #94a3b8;
      padding-top: .5rem;
    }

    /* ── Stat grid ───────────────────────────────────────────── */
    .stats-grid {
      display: grid;
      gap: 1.1rem;
      margin-bottom: 1.75rem;
    }
    .stats-4 { grid-template-columns: repeat(4, 1fr); }
    .stats-3 { grid-template-columns: repeat(3, 1fr); }

    @media (max-width: 1100px) { .stats-4 { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 680px)  { .stats-4, .stats-3 { grid-template-columns: 1fr; } }

    /* ── Stat card ───────────────────────────────────────────── */
    .stat-card {
      position: relative;
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.35rem 1.25rem;
      border-radius: .875rem;
      background: white;
      overflow: hidden;
      box-shadow: 0 1px 4px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.04);
      transition: box-shadow .2s, transform .2s;
    }
    .stat-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,.1); transform: translateY(-1px); }

    .stat-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      border-radius: .75rem;
      flex-shrink: 0;
      font-size: 1.4rem;
    }
    .stat-body { flex: 1; }
    .stat-label { display: block; font-size: .8rem; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin-bottom: .25rem; }
    .stat-value { display: block; font-size: 2rem; font-weight: 800; line-height: 1; }

    .stat-bg-icon {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      font-size: 4rem;
      opacity: .06;
    }

    /* Color variants */
    .stat-card.blue  { border-left: 4px solid #2563eb; }
    .stat-card.blue  .stat-icon { background: #dbeafe; color: #2563eb; }
    .stat-card.blue  .stat-value { color: #1e3a8a; }

    .stat-card.green  { border-left: 4px solid #16a34a; }
    .stat-card.green  .stat-icon { background: #dcfce7; color: #16a34a; }
    .stat-card.green  .stat-value { color: #14532d; }

    .stat-card.orange { border-left: 4px solid #ea580c; }
    .stat-card.orange .stat-icon { background: #ffedd5; color: #ea580c; }
    .stat-card.orange .stat-value { color: #7c2d12; }

    .stat-card.purple { border-left: 4px solid #7c3aed; }
    .stat-card.purple .stat-icon { background: #ede9fe; color: #7c3aed; }
    .stat-card.purple .stat-value { color: #4c1d95; }

    /* ── Bottom grid ─────────────────────────────────────────── */
    .bottom-grid {
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: 1.25rem;
    }
    @media (max-width: 1000px) { .bottom-grid { grid-template-columns: 1fr; } }

    /* ── Card header ─────────────────────────────────────────── */
    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem .5rem;
      border-bottom: 1px solid #e2e8f0;
    }
    .card-title {
      display: flex;
      align-items: center;
      gap: .5rem;
      font-weight: 700;
      font-size: .95rem;
      color: #1e293b;
    }
    .card-title i { color: #2563eb; }
    .card-link {
      font-size: .8rem;
      color: #2563eb;
      text-decoration: none;
      font-weight: 600;
    }
    .card-link:hover { text-decoration: underline; }

    .mb-card { margin-bottom: 1.25rem; }

    /* ── Stage distribution ──────────────────────────────────── */
    .stage-list {
      display: flex;
      flex-direction: column;
      gap: .75rem;
      padding: .25rem 0;
    }
    .stage-row {
      display: grid;
      grid-template-columns: 110px 1fr 36px;
      align-items: center;
      gap: .75rem;
    }
    .stage-name { font-size: .82rem; color: #475569; font-weight: 500; white-space: nowrap; }
    .stage-bar-wrap {
      height: 8px;
      background: #e2e8f0;
      border-radius: 4px;
      overflow: hidden;
    }
    .stage-bar-fill {
      height: 100%;
      border-radius: 4px;
      transition: width .4s ease;
      min-width: 4px;
    }
    .stage-count { font-size: .82rem; font-weight: 700; color: #334155; text-align: right; }

    /* ── Status chips (candidate) ────────────────────────────── */
    .status-chips {
      display: flex;
      flex-wrap: wrap;
      gap: .75rem;
    }
    .status-chip {
      display: flex;
      align-items: center;
      gap: .5rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: .5rem;
      padding: .5rem .75rem;
    }
    .chip-label { font-size: .82rem; color: #475569; font-weight: 500; }

    /* ── Table helpers ───────────────────────────────────────── */
    .table-link { color: #2563eb; text-decoration: none; font-weight: 600; }
    .table-link:hover { text-decoration: underline; }
    .font-medium { font-weight: 600; color: #1e293b; }

    /* ── Empty state ─────────────────────────────────────────── */
    .empty-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: .75rem;
      padding: 2rem;
      color: #94a3b8;
      font-size: .9rem;
    }
    .empty-state i { font-size: 1.5rem; }
    .empty-state a { color: #2563eb; text-decoration: none; }
    .empty-text { color: #94a3b8; font-size: .9rem; padding: .5rem 0; }

    /* ── PrimeNG overrides ───────────────────────────────────── */
    :host ::ng-deep .dash-card .p-card-body { padding: 1rem 1.25rem; }
    :host ::ng-deep .dash-card .p-card-header { padding: 0; }
    :host ::ng-deep .p-datatable th {
      background: #eff6ff !important;
      color: #1e40af !important;
      font-weight: 700 !important;
      font-size: .82rem !important;
      text-transform: uppercase !important;
      letter-spacing: .04em !important;
    }
    :host ::ng-deep .p-datatable td { font-size: .875rem; }
  `,
})
export class DashboardComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly dashboardService = inject(DashboardService);
  private readonly applicationService = inject(ApplicationService);

  loading = signal(true);
  dashboard = signal<Dashboard | null>(null);
  candidateApplications = signal<ApplicationDto[]>([]);

  stageDistribution = computed(() => {
    const dist = this.dashboard()?.stageDistribution;
    if (!dist) return [];
    return Object.entries(dist).map(([stage, count]) => ({ stage, count }));
  });

  recentApplications = computed(() => this.dashboard()?.recentApplications ?? []);

  candidateInProgress = computed(() =>
    this.candidateApplications().filter(a => !['HIRED', 'REJECTED', 'WITHDRAWN'].includes(a.stage)).length
  );

  candidateInterviews = computed(() =>
    this.candidateApplications().filter(a => a.stage === 'INTERVIEW').length
  );

  candidateStatusSummary = computed(() => {
    const map = new Map<string, number>();
    this.candidateApplications().forEach(a => map.set(a.stage, (map.get(a.stage) ?? 0) + 1));
    return Array.from(map.entries()).map(([stage, count]) => ({ stage, count }));
  });

  private totalApplications = computed(() => {
    const dist = this.dashboard()?.stageDistribution;
    if (!dist) return 0;
    return Object.values(dist).reduce((sum, n) => sum + n, 0);
  });

  ngOnInit(): void {
    if (this.authService.isCandidate()) {
      this.loadCandidateDashboard();
    } else {
      this.loadAdminRecruiterDashboard();
    }
  }

  private loadAdminRecruiterDashboard(): void {
    const req$ = this.authService.isAdmin()
      ? this.dashboardService.getAdminDashboard()
      : this.dashboardService.getRecruiterDashboard();

    req$.subscribe({
      next: res => { if (res.success) this.dashboard.set(res.data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  private loadCandidateDashboard(): void {
    this.applicationService.getMyApplications(0, 50).subscribe({
      next: res => { if (res.success) this.candidateApplications.set(res.data.content); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  formatStage(stage: string): string {
    return stage.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  getStageSeverity(stage: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    const m: Record<string, any> = {
      APPLIED: 'info', SCREENING: 'info', INTERVIEW: 'warn',
      ASSESSMENT: 'warn', OFFER: 'contrast', HIRED: 'success',
      REJECTED: 'danger', WITHDRAWN: 'secondary',
    };
    return m[stage] ?? 'info';
  }

  getStagePercentage(count: number): number {
    const total = this.totalApplications();
    return total > 0 ? Math.max((count / total) * 100, 2) : 0;
  }

  getStageColor(stage: string): string {
    const c: Record<string, string> = {
      APPLIED: '#3b82f6', SCREENING: '#6366f1', INTERVIEW: '#f59e0b',
      ASSESSMENT: '#ec4899', OFFER: '#8b5cf6', HIRED: '#22c55e',
      REJECTED: '#ef4444', WITHDRAWN: '#94a3b8',
    };
    return c[stage] ?? '#3b82f6';
  }
}
