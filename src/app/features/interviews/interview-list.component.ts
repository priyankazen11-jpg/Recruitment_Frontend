import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { Dialog } from 'primeng/dialog';
import { Textarea } from 'primeng/textarea';
import { InputNumber } from 'primeng/inputnumber';
import { DatePicker } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { Toast } from 'primeng/toast';
import { Tooltip } from 'primeng/tooltip';
import { InterviewService } from '../../core/services/interview.service';
import { AuthService } from '../../core/services/auth.service';
import { InterviewDto } from '../../core/models/interview.model';

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

@Component({
  selector: 'app-interview-list',
  standalone: true,
  providers: [MessageService],
  imports: [
    TableModule,
    Button,
    Tag,
    Dialog,
    Textarea,
    InputNumber,
    DatePicker,
    Select,
    Toast,
    Tooltip,
    DatePipe,
    FormsModule,
  ],
  styles: `
    /* Page header */
    .page-hd { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.5rem; }
    .page-hd h1 { margin:0 0 .2rem; font-size:1.5rem; font-weight:700; color:#1e3a8a; }
    .page-hd p  { margin:0; color:#64748b; font-size:.875rem; }

    /* Loading */
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }

    /* Empty state */
    .empty-wrap { display:flex; flex-direction:column; align-items:center; gap:.5rem; color:#6b7280; }
    .empty-wrap i { font-size:2.25rem; }

    /* Table action buttons */
    .action-row { display:flex; align-items:center; justify-content:center; gap:.25rem; }

    /* Dialog form layout */
    :host ::ng-deep .p-dialog .p-dialog-content .dialog-form { display:flex; flex-direction:column; gap:1rem; padding:.5rem 0; }
    :host ::ng-deep .p-dialog .p-dialog-content .field-group { display:flex; flex-direction:column; gap:.25rem; }
    :host ::ng-deep .p-dialog .p-dialog-content .field-group label { font-size:.82rem; font-weight:600; color:#334155; display:block; }
    :host ::ng-deep .p-dialog .p-dialog-content .field-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
    :host ::ng-deep .p-dialog .p-dialog-content .field-full { grid-column:span 2; }

    /* Info box */
    :host ::ng-deep .info-box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:.5rem; padding:.75rem; font-size:.875rem; color:#4b5563; }
    :host ::ng-deep .info-box p { margin:.15rem 0; }

    /* Rating row */
    .rating-row { display:flex; align-items:center; gap:.75rem; }
    .star-label  { display:flex; flex-direction:column; align-items:center; gap:.2rem; cursor:pointer; }
    .star-label i { font-size:1.5rem; transition:color .15s; }
    .star-label span { font-size:.7rem; color:#6b7280; }

    @media (max-width:600px) {
      :host ::ng-deep .p-dialog .p-dialog-content .field-grid { grid-template-columns:1fr; }
      :host ::ng-deep .p-dialog .p-dialog-content .field-full { grid-column:span 1; }
    }
  `,
  template: `
    <p-toast />

    <!-- Page Header -->
    <div class="page-hd">
      <div>
        <h1>Interviews</h1>
        <p>{{ total() }} interview{{ total() !== 1 ? 's' : '' }} scheduled</p>
      </div>
      @if (!authService.isCandidate()) {
        <p-button
          label="Schedule Interview"
          icon="pi pi-calendar-plus"
          (onClick)="openScheduleDialog()"
        />
      }
    </div>

    @if (loading()) {
      <div class="loading-wrap">
        <i class="pi pi-spin pi-spinner"></i>
      </div>
    } @else {
      <p-table
        [value]="interviews()"
        [paginator]="true"
        [rows]="pageSize()"
        [totalRecords]="total()"
        [lazy]="true"
        (onLazyLoad)="onLazyLoad($event)"
        [rowHover]="true"
        styleClass="p-datatable-sm"
        [showCurrentPageReport]="true"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} interviews"
      >
        <ng-template #header>
          <tr>
            <th>Candidate</th>
            <th>Job</th>
            <th>Scheduled Date</th>
            <th>Type</th>
            <th>Duration</th>
            <th>Interviewer</th>
            <th>Status</th>
            <th class="text-center">Actions</th>
          </tr>
        </ng-template>

        <ng-template #body let-interview>
          <tr>
            <td>
              <div style="display:flex;flex-direction:column;">
                <span class="font-medium text-sm text-gray-800">{{ interview.candidateName }}</span>
                <span class="text-xs text-gray-500">{{ interview.candidateEmail }}</span>
              </div>
            </td>
            <td class="text-sm text-gray-700">{{ interview.jobTitle }}</td>
            <td class="text-sm">{{ interview.scheduledAt | date:'medium' }}</td>
            <td>
              <p-tag
                [value]="interview.interviewType"
                [severity]="getTypeSeverity(interview.interviewType)"
              />
            </td>
            <td class="text-sm text-gray-700">{{ interview.duration }} min</td>
            <td class="text-sm text-gray-700">{{ interview.interviewerName }}</td>
            <td>
              <p-tag
                [value]="interview.status"
                [severity]="getStatusSeverity(interview.status)"
              />
            </td>
            <td class="text-center" (click)="$event.stopPropagation()">
              <div class="action-row">
                <p-button
                  icon="pi pi-eye"
                  [text]="true"
                  severity="info"
                  pTooltip="View Application"
                  (onClick)="router.navigate(['/applications', interview.applicationId])"
                />
                @if (!authService.isCandidate() && interview.status === 'SCHEDULED') {
                  <p-button
                    icon="pi pi-comment"
                    [text]="true"
                    severity="success"
                    pTooltip="Add Feedback"
                    (onClick)="openFeedbackDialog(interview)"
                  />
                  <p-button
                    icon="pi pi-times"
                    [text]="true"
                    severity="danger"
                    pTooltip="Cancel Interview"
                    (onClick)="onCancelInterview(interview)"
                  />
                }
                @if (interview.meetingLink && interview.status === 'SCHEDULED') {
                  <p-button
                    icon="pi pi-video"
                    [text]="true"
                    severity="secondary"
                    pTooltip="Join Meeting"
                    (onClick)="openMeetingLink(interview.meetingLink)"
                  />
                }
              </div>
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td colspan="8" class="text-center py-12">
              <div class="empty-wrap">
                <i class="pi pi-calendar"></i>
                <p class="text-lg font-medium">No interviews found</p>
                @if (!authService.isCandidate()) {
                  <p-button
                    label="Schedule First Interview"
                    icon="pi pi-calendar-plus"
                    (onClick)="openScheduleDialog()"
                  />
                }
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    }

    <!-- Feedback Dialog -->
    <p-dialog
      header="Add Interview Feedback"
      [(visible)]="showFeedbackDialog"
      [modal]="true"
      [style]="{ width: '480px' }"
      [draggable]="false"
      [resizable]="false"
    >
      @if (selectedInterview()) {
        <div class="dialog-form">
          <div class="info-box">
            <p><span class="font-medium">Candidate:</span> {{ selectedInterview()!.candidateName }}</p>
            <p><span class="font-medium">Job:</span> {{ selectedInterview()!.jobTitle }}</p>
            <p><span class="font-medium">Date:</span> {{ selectedInterview()!.scheduledAt | date:'medium' }}</p>
          </div>

          <div class="field-group">
            <label>Feedback <span class="text-red-500">*</span></label>
            <textarea
              pTextarea
              [(ngModel)]="feedbackForm.feedback"
              rows="5"
              placeholder="Write detailed feedback about the candidate's performance..."
            ></textarea>
          </div>

          <div class="field-group">
            <label>Rating</label>
            <div class="rating-row">
              @for (val of ratingValues; track val) {
                <label class="star-label">
                  <i
                    class="pi"
                    [class.pi-star-fill]="feedbackForm.rating !== null && val <= feedbackForm.rating"
                    [class.pi-star]="feedbackForm.rating === null || val > feedbackForm.rating"
                    [style.color]="feedbackForm.rating !== null && val <= feedbackForm.rating ? '#facc15' : '#d1d5db'"
                    (click)="feedbackForm.rating = val"
                  ></i>
                  <span>{{ val }}</span>
                </label>
              }
            </div>
          </div>

          <div class="field-group">
            <label>Additional Notes</label>
            <textarea
              pTextarea
              [(ngModel)]="feedbackForm.notes"
              rows="2"
              placeholder="Any additional notes..."
            ></textarea>
          </div>
        </div>
      }

      <ng-template #footer>
        <p-button
          label="Cancel"
          [text]="true"
          severity="secondary"
          (onClick)="showFeedbackDialog.set(false)"
        />
        <p-button
          label="Submit Feedback"
          icon="pi pi-check"
          [loading]="submittingFeedback()"
          (onClick)="onSubmitFeedback()"
        />
      </ng-template>
    </p-dialog>

    <!-- Schedule Interview Dialog -->
    <p-dialog
      header="Schedule Interview"
      [(visible)]="showScheduleDialog"
      [modal]="true"
      [style]="{ width: '540px' }"
      [draggable]="false"
      [resizable]="false"
    >
      <div class="dialog-form">
        <div class="field-group">
          <label>Application ID (UUID) <span class="text-red-500">*</span></label>
          <input
            type="text"
            [(ngModel)]="scheduleForm.applicationId"
            placeholder="e.g. 737aa25e-7dfa-4c5f-80ba-06ca0ddadc14"
          />
        </div>

        <div class="field-grid">
          <div class="field-group field-full">
            <label>Scheduled Date & Time <span class="text-red-500">*</span></label>
            <p-datepicker
              [(ngModel)]="scheduleForm.scheduledAt"
              [showTime]="true"
              hourFormat="12"
              placeholder="Select date and time"
              dateFormat="mm/dd/yy"
            />
          </div>

          <div class="field-group">
            <label>Duration (minutes)</label>
            <p-inputnumber
              [(ngModel)]="scheduleForm.durationMinutes"
              [min]="15"
              [max]="480"
              [step]="15"
              placeholder="60"
            />
          </div>

          <div class="field-group">
            <label>Interview Type <span class="text-red-500">*</span></label>
            <p-select
              [options]="interviewTypeOptions"
              [(ngModel)]="scheduleForm.type"
              optionLabel="label"
              optionValue="value"
              placeholder="Select type"
            />
          </div>

          <div class="field-group field-full">
            <label>Meeting Link</label>
            <input
              type="url"
              [(ngModel)]="scheduleForm.meetingLink"
              placeholder="https://meet.google.com/..."
            />
          </div>

          <div class="field-group">
            <label>Interviewer Name</label>
            <input
              type="text"
              [(ngModel)]="scheduleForm.interviewerName"
              placeholder="Full name"
            />
          </div>

          <div class="field-group">
            <label>Interviewer Email</label>
            <input
              type="email"
              [(ngModel)]="scheduleForm.interviewerEmail"
              placeholder="interviewer@company.com"
            />
          </div>

          <div class="field-group field-full">
            <label>Notes</label>
            <textarea
              pTextarea
              [(ngModel)]="scheduleForm.notes"
              rows="3"
              placeholder="Any notes for this interview..."
            ></textarea>
          </div>
        </div>
      </div>

      <ng-template #footer>
        <p-button
          label="Cancel"
          [text]="true"
          severity="secondary"
          (onClick)="showScheduleDialog.set(false)"
        />
        <p-button
          label="Schedule Interview"
          icon="pi pi-calendar-plus"
          [loading]="scheduling()"
          (onClick)="onScheduleInterview()"
        />
      </ng-template>
    </p-dialog>
  `,
})
export class InterviewListComponent implements OnInit {
  readonly authService = inject(AuthService);
  readonly router = inject(Router);
  private readonly interviewService = inject(InterviewService);
  private readonly messageService = inject(MessageService);

  interviews = signal<InterviewDto[]>([]);
  loading = signal(false);
  total = signal(0);
  currentPage = signal(0);
  pageSize = signal(10);

  selectedInterview = signal<InterviewDto | null>(null);
  showFeedbackDialog = signal(false);
  showScheduleDialog = signal(false);
  submittingFeedback = signal(false);
  scheduling = signal(false);

  readonly ratingValues = [1, 2, 3, 4, 5];

  feedbackForm: {
    feedback: string;
    rating: number | null;
    notes: string;
  } = {
    feedback: '',
    rating: null,
    notes: '',
  };

  scheduleForm: {
    applicationId: string;
    scheduledAt: Date | null;
    durationMinutes: number;
    type: string;
    meetingLink: string;
    interviewerName: string;
    interviewerEmail: string;
    notes: string;
  } = {
    applicationId: '',
    scheduledAt: null,
    durationMinutes: 60,
    type: '',
    meetingLink: '',
    interviewerName: '',
    interviewerEmail: '',
    notes: '',
  };

  readonly interviewTypeOptions = [
    { label: 'Phone', value: 'PHONE' },
    { label: 'Video', value: 'VIDEO' },
    { label: 'On-site', value: 'ONSITE' },
  ];
  private readonly uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  ngOnInit(): void {
    this.loadInterviews();
  }

  loadInterviews(): void {
    this.loading.set(true);
    this.interviewService.getMyInterviews(this.currentPage(), this.pageSize()).subscribe({
      next: (res) => {
        if (res.success) {
          this.interviews.set(res.data.content);
          this.total.set(res.data.totalElements);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onLazyLoad(event: any): void {
    const page = Math.floor(event.first / event.rows);
    const size = event.rows;
    if (page === this.currentPage() && size === this.pageSize() && this.interviews().length > 0) {
      return; // prevent duplicate calls
    }
    this.currentPage.set(page);
    this.pageSize.set(size);
    this.loadInterviews();
  }

  openFeedbackDialog(interview: InterviewDto): void {
    this.selectedInterview.set(interview);
    this.feedbackForm = { feedback: '', rating: null, notes: '' };
    this.showFeedbackDialog.set(true);
  }

  openScheduleDialog(): void {
    const currentUser = this.authService.currentUser();
    this.scheduleForm = {
      applicationId: '',
      scheduledAt: null,
      durationMinutes: 60,
      type: '',
      meetingLink: '',
      interviewerName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}`.trim() : '',
      interviewerEmail: currentUser?.email ?? '',
      notes: '',
    };
    this.showScheduleDialog.set(true);
  }

  onSubmitFeedback(): void {
    const interview = this.selectedInterview();
    if (!interview || !this.feedbackForm.feedback) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Please enter feedback' });
      return;
    }
    if (this.feedbackForm.rating === null) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Please select a rating' });
      return;
    }

    this.submittingFeedback.set(true);
    this.interviewService.addFeedback(interview.id, {
      feedback: this.feedbackForm.feedback,
      rating: this.feedbackForm.rating,
      notes: this.feedbackForm.notes || undefined,
    }).subscribe({
      next: (res) => {
        if (res.success) {
          this.interviews.update(list =>
            list.map(i => i.id === interview.id ? res.data : i)
          );
          this.showFeedbackDialog.set(false);
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Feedback submitted successfully' });
        }
        this.submittingFeedback.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit feedback' });
        this.submittingFeedback.set(false);
      },
    });
  }

  onCancelInterview(interview: InterviewDto): void {
    if (confirm(`Are you sure you want to cancel the interview with ${interview.candidateName}?`)) {
      this.interviewService.cancelInterview(interview.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.interviews.update(list =>
              list.map(i => i.id === interview.id ? { ...i, status: 'CANCELLED' } : i)
            );
            this.messageService.add({ severity: 'info', summary: 'Cancelled', detail: 'Interview has been cancelled' });
          }
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to cancel interview' });
        },
      });
    }
  }

  onScheduleInterview(): void {
    if (!this.scheduleForm.applicationId || !this.scheduleForm.scheduledAt || !this.scheduleForm.type
      || !this.scheduleForm.interviewerName || !this.scheduleForm.interviewerEmail) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Please fill all required fields' });
      return;
    }
    if (!this.uuidPattern.test(this.scheduleForm.applicationId.trim())) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Application ID must be a valid UUID' });
      return;
    }
    if (this.scheduleForm.scheduledAt <= new Date()) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Scheduled time must be in the future' });
      return;
    }

    this.scheduling.set(true);
    this.interviewService.scheduleInterview({
      applicationId: this.scheduleForm.applicationId.trim(),
      scheduledAt: this.formatLocalDateTime(this.scheduleForm.scheduledAt),
      duration: this.scheduleForm.durationMinutes,
      interviewType: this.scheduleForm.type,
      meetingLink: this.scheduleForm.meetingLink || undefined,
      interviewerName: this.scheduleForm.interviewerName || undefined,
      interviewerEmail: this.scheduleForm.interviewerEmail || undefined,
    }).subscribe({
      next: (res) => {
        if (res.success) {
          this.interviews.update(list => [res.data, ...list]);
          this.total.update(n => n + 1);
          this.showScheduleDialog.set(false);
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Interview scheduled successfully' });
        }
        this.scheduling.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to schedule interview' });
        this.scheduling.set(false);
      },
    });
  }

  private formatLocalDateTime(date: Date): string {
    const pad = (n: number): string => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  openMeetingLink(link: string): void {
    window.open(link, '_blank', 'noopener,noreferrer');
  }

  getTypeSeverity(type: string): TagSeverity {
    const map: Record<string, TagSeverity> = {
      PHONE: 'info',
      VIDEO: 'secondary',
      ONSITE: 'contrast',
    };
    return map[type] ?? 'info';
  }

  getStatusSeverity(status: string): TagSeverity {
    const map: Record<string, TagSeverity> = {
      SCHEDULED: 'info',
      COMPLETED: 'success',
      CANCELLED: 'danger',
      NO_SHOW: 'warn',
    };
    return map[status] ?? 'secondary';
  }
}
