import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { Tooltip } from 'primeng/tooltip';
import { ApplicationService } from '../../../core/services/application.service';
import { AuthService } from '../../../core/services/auth.service';
import { ApplicationDto } from '../../../core/models/application.model';

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

@Component({
  selector: 'app-application-list',
  standalone: true,
  imports: [TableModule, Button, Tag, Tooltip, DatePipe, RouterLink],
  styles: `
    .page-hd { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.5rem; }
    .page-hd h1 { margin:0 0 .2rem; font-size:1.5rem; font-weight:700; color:#1e3a8a; }
    .page-hd p  { margin:0; color:#64748b; font-size:.875rem; }
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }
    .empty-wrap { display:flex; flex-direction:column; align-items:center; gap:.5rem; color:#6b7280; }
    .action-row { display:flex; align-items:center; justify-content:center; gap:.25rem; }
    .candidate-cell { display:flex; flex-direction:column; }
    .stars-row { display:flex; align-items:center; gap:.2rem; }
  `,
  template: `
    <div class="page-hd">
      <div>
        <h1>@if (authService.isCandidate()) { My Applications } @else { Applications }</h1>
        <p>{{ total() }} application{{ total() !== 1 ? 's' : '' }} found</p>
      </div>
      @if (!authService.isCandidate()) {
        <p-button label="Back to Jobs" icon="pi pi-arrow-left" [text]="true" severity="secondary" routerLink="/jobs" />
      }
    </div>

    @if (loading()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    } @else {
      <p-table
        [value]="applications()"
        [paginator]="true"
        [rows]="pageSize()"
        [first]="currentPage() * pageSize()"
        [totalRecords]="total()"
        [lazy]="true"
        (onPage)="onLazyLoad($event)"
        [rowHover]="true"
        styleClass="p-datatable-sm"
        [showCurrentPageReport]="true"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} applications"
      >
        <ng-template #header>
          <tr>
            <th>Job Title</th>
            @if (!authService.isCandidate()) {
              <th>Candidate</th>
            }
            <th>Stage</th>
            <th>Rating</th>
            <th>Applied Date</th>
            <th class="text-center">Actions</th>
          </tr>
        </ng-template>

        <ng-template #body let-app>
          <tr
            class="cursor-pointer"
            (click)="navigateToDetail(app.id)"
          >
            <td class="font-medium text-gray-800">{{ app.jobTitle }}</td>
            @if (!authService.isCandidate()) {
              <td>
                <div class="candidate-cell">
                  <span class="font-medium text-sm">{{ app.candidateName }}</span>
                  <span class="text-xs text-gray-500">{{ app.candidateEmail }}</span>
                </div>
              </td>
            }
            <td>
              <p-tag [value]="formatStage(app.stage)" [severity]="getStageSeverity(app.stage)" />
            </td>
            <td>
              <div class="stars-row">
                @for (star of getStars(app.rating); track $index) {
                  <i
                    class="pi text-sm"
                    [class.pi-star-fill]="star"
                    [class.pi-star]="!star"
                    [class.text-yellow-400]="star"
                    [class.text-gray-300]="!star"
                  ></i>
                }
                @if (!app.rating) {
                  <span class="text-xs text-gray-400">No rating</span>
                }
              </div>
            </td>
            <td>{{ app.appliedAt | date:'mediumDate' }}</td>
            <td class="text-center" (click)="$event.stopPropagation()">
              <div class="action-row">
                <p-button
                  icon="pi pi-eye"
                  [text]="true"
                  severity="info"
                  pTooltip="View Details"
                  [routerLink]="['/applications', app.id]"
                />
                @if (authService.isCandidate() && canWithdraw(app.stage)) {
                  <p-button
                    icon="pi pi-times-circle"
                    [text]="true"
                    severity="danger"
                    pTooltip="Withdraw Application"
                    (onClick)="onWithdraw(app)"
                  />
                }
              </div>
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td [attr.colspan]="authService.isCandidate() ? 5 : 6" class="text-center py-12">
              <div class="empty-wrap">
                <i class="pi pi-file" style="font-size:2.25rem;"></i>
                <p class="text-lg font-medium">No applications found</p>
                @if (authService.isCandidate()) {
                  <p class="text-sm">Browse jobs and apply to get started</p>
                  <p-button label="Browse Jobs" icon="pi pi-briefcase" routerLink="/jobs" />
                }
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    }
  `,
})
export class ApplicationListComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly applicationService = inject(ApplicationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  applications = signal<ApplicationDto[]>([]);
  loading = signal(false);
  total = signal(0);
  currentPage = signal(0);
  pageSize = signal(10);

  private jobId: string | null = null;

  ngOnInit(): void {
    this.jobId = this.route.snapshot.queryParamMap.get('jobId');
    this.loadApplications();
  }

  loadApplications(): void {
    this.loading.set(true);

    if (this.authService.isCandidate()) {
      this.applicationService.getMyApplications(this.currentPage(), this.pageSize()).subscribe({
        next: (res) => {
          if (res.success) {
            this.applications.set(res.data.content);
            this.total.set(res.data.totalElements);
          }
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    } else {
      const targetJobId = this.jobId;
      if (targetJobId) {
        this.applicationService.getApplicationsByJob(targetJobId, this.currentPage(), this.pageSize()).subscribe({
          next: (res) => {
            if (res.success) {
              this.applications.set(res.data.content);
              this.total.set(res.data.totalElements);
            }
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
      } else {
        this.applicationService.getManagedApplications(this.currentPage(), this.pageSize()).subscribe({
          next: (res) => {
            if (res.success) {
              this.applications.set(res.data.content);
              this.total.set(res.data.totalElements);
            }
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
      }
    }
  }

  onLazyLoad(event: any): void {
    const size = event.rows ?? this.pageSize();
    const page = event.page ?? Math.floor((event.first ?? 0) / size);
    if (page === this.currentPage() && size === this.pageSize() && this.applications().length > 0) {
      return;
    }
    this.currentPage.set(page);
    this.pageSize.set(size);
    this.loadApplications();
  }

  navigateToDetail(id: string): void {
    this.router.navigate(['/applications', id]);
  }

  onWithdraw(app: ApplicationDto): void {
    if (confirm(`Are you sure you want to withdraw your application for "${app.jobTitle}"?`)) {
      this.applicationService.withdrawApplication(app.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.loadApplications();
          }
        },
      });
    }
  }

  canWithdraw(stage: string): boolean {
    return stage === 'APPLIED' || stage === 'SCREENING';
  }

  formatStage(stage: string): string {
    return stage.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  getStageSeverity(stage: string): TagSeverity {
    const map: Record<string, TagSeverity> = {
      APPLIED: 'info',
      SCREENING: 'warn',
      INTERVIEW: 'contrast',
      TECHNICAL_TEST: 'secondary',
      OFFER: 'success',
      HIRED: 'success',
      REJECTED: 'danger',
    };
    return map[stage] ?? 'info';
  }

  getStars(rating?: number): boolean[] {
    if (!rating) return [];
    return Array.from({ length: 5 }, (_, i) => i < rating);
  }
}
