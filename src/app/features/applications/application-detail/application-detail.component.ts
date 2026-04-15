import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { Card } from 'primeng/card';
import { Dialog } from 'primeng/dialog';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { InputNumber } from 'primeng/inputnumber';
import { DatePicker } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { Toast } from 'primeng/toast';
import { Tooltip } from 'primeng/tooltip';
import { ApplicationService } from '../../../core/services/application.service';
import { InterviewService } from '../../../core/services/interview.service';
import { AuthService } from '../../../core/services/auth.service';
import { ApplicationDto } from '../../../core/models/application.model';
import { InterviewDto } from '../../../core/models/interview.model';
import { environment } from '../../../../environments/environment';

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

const STAGES = ['APPLIED', 'SCREENING', 'INTERVIEW', 'TECHNICAL_TEST', 'OFFER', 'HIRED'];

@Component({
  selector: 'app-application-detail',
  standalone: true,
  providers: [MessageService],
  imports: [
    Button,
    Tag,
    Card,
    Dialog,
    Select,
    Textarea,
    InputNumber,
    DatePicker,
    TableModule,
    Toast,
    Tooltip,
    DatePipe,
    RouterLink,
    FormsModule,
  ],
  styles: `
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }
    .page-hd { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.5rem; }
    .page-hd-left { display:flex; align-items:center; gap:.75rem; }
    .page-hd h1 { margin:0; font-size:1.5rem; font-weight:700; color:#1f2937; }
    .page-hd p { margin:.2rem 0 0; font-size:.875rem; color:#6b7280; }
    .empty-state { display:flex; flex-direction:column; align-items:center; justify-content:center; height:16rem; gap:.5rem; color:#6b7280; }
    .empty-state i { font-size:2.25rem; }

    /* Stage pipeline */
    .pipeline-wrap { background:white; border-radius:.75rem; box-shadow:0 1px 3px rgba(0,0,0,.06); border:1px solid #f3f4f6; padding:1.5rem; margin-bottom:1.5rem; }
    .pipeline-title { font-size:.75rem; font-weight:600; color:#6b7280; letter-spacing:.05em; text-transform:uppercase; margin:0 0 1rem; }
    .pipeline-stages { display:flex; align-items:center; overflow-x:auto; padding-bottom:.5rem; }
    .stage-item { display:flex; align-items:center; flex-shrink:0; }
    .stage-bubble-wrap { display:flex; flex-direction:column; align-items:center; }
    .stage-bubble { width:2.25rem; height:2.25rem; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.875rem; font-weight:700; border:2px solid; transition:all .15s; }
    .stage-bubble.active { background:#2563eb; border-color:#2563eb; color:white; }
    .stage-bubble.past { background:#2563eb; border-color:#2563eb; color:white; }
    .stage-bubble.future { background:white; border-color:#d1d5db; color:#9ca3af; }
    .stage-bubble.current { box-shadow:0 0 0 4px rgba(37,99,235,.2); }
    .stage-label { font-size:.72rem; font-weight:500; white-space:nowrap; margin-top:.4rem; }
    .stage-label.active { color:#2563eb; }
    .stage-label.future { color:#9ca3af; }
    .stage-connector { height:2px; width:3rem; margin:0 .25rem .9rem; }
    .stage-connector.active { background:#2563eb; }
    .stage-connector.future { background:#e5e7eb; }

    /* Layout */
    .content-grid { display:grid; grid-template-columns:1fr; gap:1.5rem; }
    @media (min-width:1024px) { .content-grid { grid-template-columns:2fr 1fr; } }
    .main-col { display:flex; flex-direction:column; gap:1.5rem; }
    .side-col { display:flex; flex-direction:column; gap:1.5rem; }

    /* Info grid */
    .info-grid { display:grid; grid-template-columns:1fr 1fr; gap:1.25rem; }
    @media (max-width:640px) { .info-grid { grid-template-columns:1fr; } }
    .info-label { font-size:.72rem; color:#6b7280; text-transform:uppercase; letter-spacing:.04em; margin:0 0 .2rem; }
    .info-value { font-size:.875rem; font-weight:600; color:#1f2937; margin:0; }
    .info-sub { font-size:.8rem; color:#6b7280; margin:.1rem 0 0; }
    .section-sep { margin-top:1.25rem; padding-top:1.25rem; border-top:1px solid #f3f4f6; }

    /* Stars */
    .stars-row { display:flex; align-items:center; gap:.25rem; }
    .stars-row i { font-size:1rem; }
    .stars-row span { font-size:.8rem; color:#6b7280; margin-left:.25rem; }

    /* Resume link */
    .resume-link { display:inline-flex; align-items:center; gap:.375rem; font-size:.875rem; font-weight:500; color:#2563eb; text-decoration:none; }
    button.resume-link { background:none; border:none; padding:0; cursor:pointer; }
    .resume-link:hover { text-decoration:underline; }
    .resume-actions { display:flex; align-items:center; gap:1rem; flex-wrap:wrap; }

    /* Empty interviews */
    .empty-interviews { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:2.5rem 1rem; gap:.5rem; color:#9ca3af; }
    .empty-interviews i { font-size:1.875rem; }
    .empty-interviews p { font-size:.875rem; margin:0; }

    /* Card header slot */
    .card-hd { display:flex; align-items:center; justify-content:space-between; padding:1.25rem 1.5rem .5rem; }
    .card-hd h2 { font-size:.9rem; font-weight:600; color:#1f2937; margin:0; }
    .card-hd-plain { padding:1.25rem 1.5rem .5rem; }
    .card-hd-plain h2 { font-size:.9rem; font-weight:600; color:#1f2937; margin:0; }

    /* Side form */
    .side-form { display:flex; flex-direction:column; gap:1rem; }
    .side-form label { font-size:.82rem; font-weight:600; color:#334155; }
    .side-form .field-group { display:flex; flex-direction:column; gap:.3rem; }
    .rating-stars { display:flex; align-items:center; gap:.75rem; }
    .star-pick { display:flex; flex-direction:column; align-items:center; gap:.2rem; cursor:pointer; }
    .star-pick i { font-size:1.5rem; cursor:pointer; }
    .star-pick i.filled { color:#facc15; }
    .star-pick i.empty { color:#d1d5db; }
    .star-pick span { font-size:.72rem; color:#6b7280; }
    .rating-hint { font-size:.8rem; color:#6b7280; margin:0; }
    .quick-actions { display:flex; flex-direction:column; gap:.5rem; }

    /* Schedule dialog */
    :host ::ng-deep .p-dialog .schedule-form { display:flex; flex-direction:column; gap:1rem; padding:.5rem 0; }
    :host ::ng-deep .p-dialog .schedule-form .field-group { display:flex; flex-direction:column; gap:.25rem; }
    :host ::ng-deep .p-dialog .schedule-form .field-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
    :host ::ng-deep .p-dialog .schedule-form .field-full { grid-column:span 2; }
    :host ::ng-deep .p-dialog .schedule-form label { font-size:.82rem; font-weight:600; color:#334155; }
    :host ::ng-deep .p-dialog .schedule-form .req { color:#ef4444; }
  `,
  template: `
    <p-toast />

    @if (loading()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    } @else if (application()) {

      <!-- Header -->
      <div class="page-hd">
        <div class="page-hd-left">
          <p-button icon="pi pi-arrow-left" [text]="true" severity="secondary" pTooltip="Back to Applications" routerLink="/applications" />
          <div>
            <h1>{{ application()!.jobTitle }}</h1>
            <p>Application Detail</p>
          </div>
        </div>
        @if (!authService.isCandidate()) {
          <p-button label="Schedule Interview" icon="pi pi-calendar-plus" (onClick)="openScheduleDialog()" />
        }
      </div>

      <!-- Stage Pipeline -->
      <div class="pipeline-wrap">
        <p class="pipeline-title">Application Pipeline</p>
        <div class="pipeline-stages">
          @for (stage of allStages; track stage; let last = $last) {
            <div class="stage-item">
              <div class="stage-bubble-wrap">
                <div class="stage-bubble"
                  [class.past]="isBeforeCurrentStage(stage, application()!.stage)"
                  [class.active]="stage === application()!.stage"
                  [class.current]="stage === application()!.stage"
                  [class.future]="!isCurrentOrPastStage(stage, application()!.stage)"
                >
                  @if (isBeforeCurrentStage(stage, application()!.stage)) {
                    <i class="pi pi-check" style="font-size:.7rem;"></i>
                  } @else {
                    {{ $index + 1 }}
                  }
                </div>
                <span class="stage-label" [class.active]="isCurrentOrPastStage(stage, application()!.stage)" [class.future]="!isCurrentOrPastStage(stage, application()!.stage)">
                  {{ formatStage(stage) }}
                </span>
              </div>
              @if (!last) {
                <div class="stage-connector"
                  [class.active]="isBeforeCurrentStage(stage, application()!.stage) || stage === application()!.stage"
                  [class.future]="!isBeforeCurrentStage(stage, application()!.stage) && stage !== application()!.stage"
                ></div>
              }
            </div>
          }
        </div>
      </div>

      <!-- Two-column layout -->
      <div class="content-grid">

        <!-- Left: Application Info -->
        <div class="main-col">

          <!-- Basic Info Card -->
          <p-card>
            <ng-template #header>
              <div class="card-hd">
                <h2>Application Information</h2>
                <p-tag [value]="formatStage(application()!.stage)" [severity]="getStageSeverity(application()!.stage)" />
              </div>
            </ng-template>

            <div class="info-grid">
              <div>
                <p class="info-label">Job Title</p>
                <p class="info-value">{{ application()!.jobTitle }}</p>
              </div>
              <div>
                <p class="info-label">Candidate</p>
                <p class="info-value">{{ application()!.candidateName }}</p>
                <p class="info-sub">{{ application()!.candidateEmail }}</p>
              </div>
              <div>
                <p class="info-label">Applied On</p>
                <p class="info-value">{{ application()!.appliedAt | date:'longDate' }}</p>
              </div>
              <div>
                <p class="info-label">Last Updated</p>
                <p class="info-value">{{ application()!.updatedAt | date:'longDate' }}</p>
              </div>
              @if (application()!.rating) {
                <div>
                  <p class="info-label">Rating</p>
                  <div class="stars-row">
                    @for (star of getStars(application()!.rating); track $index) {
                      <i class="pi" [class.pi-star-fill]="star" [class.pi-star]="!star" [style.color]="star ? '#facc15' : '#d1d5db'"></i>
                    }
                    <span>{{ application()!.rating }}/5</span>
                  </div>
                </div>
              }
              @if (application()!.resumeUrl) {
                <div>
                  <p class="info-label">Resume</p>
                  <div class="resume-actions">
                    <button type="button" class="resume-link" (click)="onViewResume(application()!.resumeUrl)">
                      <i class="pi pi-eye" style="font-size:.72rem;"></i>
                      View Resume
                    </button>
                    <button type="button" class="resume-link" (click)="onDownloadResume(application()!.resumeUrl, application()!.candidateName)">
                      <i class="pi pi-download" style="font-size:.72rem;"></i>
                      Download Resume
                    </button>
                  </div>
                </div>
              }
            </div>

            @if (application()!.coverLetter) {
              <div class="section-sep">
                <p class="info-label">Cover Letter</p>
                <p style="color:#374151;white-space:pre-line;font-size:.875rem;line-height:1.6;margin:.5rem 0 0;">{{ application()!.coverLetter }}</p>
              </div>
            }
            @if (application()!.notes) {
              <div class="section-sep">
                <p class="info-label">Notes</p>
                <p style="color:#374151;font-size:.875rem;line-height:1.6;margin:.5rem 0 0;">{{ application()!.notes }}</p>
              </div>
            }
          </p-card>

          <!-- Interview History -->
          <p-card>
            <ng-template #header>
              <div class="card-hd-plain"><h2>Interview History</h2></div>
            </ng-template>
            @if (interviews().length > 0) {
              <p-table [value]="interviews()" styleClass="p-datatable-sm" [scrollable]="true">
                <ng-template #header>
                  <tr>
                    <th>Scheduled Date</th>
                    <th>Type</th>
                    <th>Duration</th>
                    <th>Interviewer</th>
                    <th>Status</th>
                    @if (authService.isCandidate()) {
                      <th>Meeting</th>
                    }
                    <th>Feedback</th>
                  </tr>
                </ng-template>
                <ng-template #body let-interview>
                  <tr>
                    <td>{{ interview.scheduledAt | date:'medium' }}</td>
                    <td><p-tag [value]="interview.interviewType" [severity]="getInterviewTypeSeverity(interview.interviewType)" /></td>
                    <td>{{ interview.duration }} min</td>
                    <td>{{ interview.interviewerName }}</td>
                    <td><p-tag [value]="interview.status" [severity]="getInterviewStatusSeverity(interview.status)" /></td>
                    @if (authService.isCandidate()) {
                      <td>
                        @if (interview.meetingLink && interview.status === 'SCHEDULED') {
                          <p-button
                            label="Join Meeting"
                            icon="pi pi-video"
                            [text]="true"
                            severity="info"
                            (onClick)="openMeetingLink(interview.meetingLink)"
                          />
                        } @else {
                          <span style="color:#9ca3af;">-</span>
                        }
                      </td>
                    }
                    <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.875rem;color:#4b5563;">{{ interview.feedback ?? '-' }}</td>
                  </tr>
                </ng-template>
                <ng-template #emptymessage>
                  <tr>
                    <td [attr.colspan]="authService.isCandidate() ? 7 : 6" style="text-align:center;padding:2rem;color:#9ca3af;">
                      No interviews scheduled yet
                    </td>
                  </tr>
                </ng-template>
              </p-table>
            } @else {
              <div class="empty-interviews">
                <i class="pi pi-calendar"></i>
                <p>No interviews scheduled yet</p>
              </div>
            }
          </p-card>
        </div>

          <!-- Right: Actions -->
          @if (!authService.isCandidate()) {
            <div class="side-col">

            <!-- Update Stage -->
            <p-card>
              <ng-template #header>
                <div class="card-hd-plain"><h2>Update Stage</h2></div>
              </ng-template>
              <div class="side-form">
                <div class="field-group">
                  <label>Stage</label>
                  <p-select [options]="stageOptions" [(ngModel)]="selectedStage" optionLabel="label" optionValue="value" placeholder="Select stage" styleClass="w-full" />
                </div>
                <div class="field-group">
                  <label>Notes</label>
                  <textarea pTextarea [(ngModel)]="stageNotes" rows="3" placeholder="Add notes about this stage change..."></textarea>
                </div>
                <p-button label="Update Stage" icon="pi pi-refresh" styleClass="w-full" [loading]="updatingStage()" (onClick)="onUpdateStage()" />
              </div>
            </p-card>

            <!-- Rate Candidate -->
            <p-card>
              <ng-template #header>
                <div class="card-hd-plain"><h2>Rate Candidate</h2></div>
              </ng-template>
              <div class="side-form">
                <p class="rating-hint">Current rating: {{ application()?.rating ?? 'Not rated' }}</p>
                <div class="rating-stars">
                  @for (val of ratingValues; track val) {
                    <label class="star-pick">
                      <input type="radio" name="rating" [value]="val" [(ngModel)]="selectedRating" style="position:absolute;opacity:0;width:0;height:0;" />
                      <i class="pi" [class.pi-star-fill]="selectedRating !== null && val <= selectedRating" [class.pi-star]="selectedRating === null || val > selectedRating" [class.filled]="selectedRating !== null && val <= selectedRating" [class.empty]="selectedRating === null || val > selectedRating" (click)="selectedRating = val"></i>
                      <span>{{ val }}</span>
                    </label>
                  }
                </div>
                <p-button label="Save Rating" icon="pi pi-star" styleClass="w-full" severity="secondary" [loading]="updatingRating()" [disabled]="selectedRating === null" (onClick)="onRate()" />
              </div>
            </p-card>

            <!-- Quick Actions -->
            <p-card>
              <ng-template #header>
                <div class="card-hd-plain"><h2>Quick Actions</h2></div>
              </ng-template>
              <div class="quick-actions">
                <p-button label="Schedule Interview" icon="pi pi-calendar-plus" styleClass="w-full" severity="info" (onClick)="openScheduleDialog()" />
                <p-button label="Reject Applicant" icon="pi pi-ban" styleClass="w-full" severity="danger" [outlined]="true" (onClick)="onReject()" />
              </div>
            </p-card>
          </div>
        }
      </div>

      <!-- Schedule Interview Dialog -->
      <p-dialog header="Schedule Interview" [(visible)]="showScheduleDialog" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
        <div class="schedule-form">
          <div class="field-grid">
            <div class="field-group field-full">
              <label>Scheduled Date & Time <span class="req">*</span></label>
              <p-datepicker [(ngModel)]="interviewForm.scheduledAt" [showTime]="true" hourFormat="12" placeholder="Select date and time" styleClass="w-full" dateFormat="mm/dd/yy" />
            </div>
            <div class="field-group">
              <label>Duration (minutes)</label>
              <p-inputnumber [(ngModel)]="interviewForm.durationMinutes" [min]="15" [max]="480" [step]="15" placeholder="60" styleClass="w-full" />
            </div>
            <div class="field-group">
              <label>Interview Type <span class="req">*</span></label>
              <p-select [options]="interviewTypeOptions" [(ngModel)]="interviewForm.type" optionLabel="label" optionValue="value" placeholder="Select type" styleClass="w-full" />
            </div>
            <div class="field-group field-full">
              <label>Meeting Link</label>
              <input type="url" [(ngModel)]="interviewForm.meetingLink" placeholder="https://meet.google.com/..." />
            </div>
            <div class="field-group">
              <label>Interviewer Name</label>
              <input type="text" [(ngModel)]="interviewForm.interviewerName" placeholder="Interviewer full name" />
            </div>
            <div class="field-group">
              <label>Interviewer Email</label>
              <input type="email" [(ngModel)]="interviewForm.interviewerEmail" placeholder="interviewer@company.com" />
            </div>
            <div class="field-group field-full">
              <label>Notes</label>
              <textarea pTextarea [(ngModel)]="interviewForm.notes" rows="3" placeholder="Any additional notes for the interview..."></textarea>
            </div>
          </div>
        </div>
        <ng-template #footer>
          <p-button label="Cancel" [text]="true" severity="secondary" (onClick)="showScheduleDialog.set(false)" />
          <p-button label="Schedule Interview" icon="pi pi-calendar-plus" [loading]="schedulingInterview()" (onClick)="onScheduleInterview()" />
        </ng-template>
      </p-dialog>

    } @else if (!loading()) {
      <div class="empty-state">
        <i class="pi pi-exclamation-circle"></i>
        <p>Application not found</p>
        <p-button label="Back to Applications" icon="pi pi-arrow-left" [text]="true" routerLink="/applications" />
      </div>
    }
  `,
})
export class ApplicationDetailComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly applicationService = inject(ApplicationService);
  private readonly interviewService = inject(InterviewService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly http = inject(HttpClient);

  application = signal<ApplicationDto | null>(null);
  interviews = signal<InterviewDto[]>([]);
  loading = signal(false);
  updatingStage = signal(false);
  updatingRating = signal(false);
  schedulingInterview = signal(false);
  showScheduleDialog = signal(false);

  selectedStage = '';
  stageNotes = '';
  selectedRating: number | null = null;

  readonly allStages = STAGES;
  readonly ratingValues = [1, 2, 3, 4, 5];

  interviewForm: {
    scheduledAt: Date | null;
    durationMinutes: number;
    type: string;
    meetingLink: string;
    interviewerName: string;
    interviewerEmail: string;
    notes: string;
  } = {
    scheduledAt: null,
    durationMinutes: 60,
    type: '',
    meetingLink: '',
    interviewerName: '',
    interviewerEmail: '',
    notes: '',
  };

  readonly stageOptions = STAGES.map(s => ({
    label: s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    value: s,
  }));

  readonly interviewTypeOptions = [
    { label: 'Phone', value: 'PHONE' },
    { label: 'Video', value: 'VIDEO' },
    { label: 'On-site', value: 'ONSITE' },
  ];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadApplication(id);
    }
  }

  private loadApplication(id: string): void {
    this.loading.set(true);
    this.applicationService.getApplicationById(id).subscribe({
      next: (res) => {
        if (res.success) {
          this.application.set(res.data);
          this.selectedStage = res.data.stage;
          this.selectedRating = res.data.rating ?? null;
          this.loadInterviews(id);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  private loadInterviews(applicationId: string): void {
    this.interviewService.getByApplication(applicationId).subscribe({
      next: (res) => {
        if (res.success) {
          this.interviews.set(res.data);
        }
      },
    });
  }

  onUpdateStage(): void {
    const app = this.application();
    if (!app || !this.selectedStage) return;

    this.updatingStage.set(true);
    this.applicationService.updateStage(app.id, {
      stage: this.selectedStage,
      notes: this.stageNotes || undefined,
    }).subscribe({
      next: (res) => {
        if (res.success) {
          this.application.set(res.data);
          this.stageNotes = '';
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Stage updated successfully' });
        }
        this.updatingStage.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update stage' });
        this.updatingStage.set(false);
      },
    });
  }

  onRate(): void {
    const app = this.application();
    if (!app || this.selectedRating === null) return;

    this.updatingRating.set(true);
    this.applicationService.rateCandidate(app.id, this.selectedRating).subscribe({
      next: (res) => {
        if (res.success) {
          this.application.set(res.data);
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Rating saved' });
        }
        this.updatingRating.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save rating' });
        this.updatingRating.set(false);
      },
    });
  }

  onReject(): void {
    const app = this.application();
    if (!app) return;
    if (confirm('Are you sure you want to reject this applicant?')) {
      this.updatingStage.set(true);
      this.applicationService.updateStage(app.id, { stage: 'REJECTED' }).subscribe({
        next: (res) => {
          if (res.success) {
            this.application.set(res.data);
            this.selectedStage = 'REJECTED';
            this.messageService.add({ severity: 'info', summary: 'Updated', detail: 'Application marked as rejected' });
          }
          this.updatingStage.set(false);
        },
        error: () => this.updatingStage.set(false),
      });
    }
  }

  openScheduleDialog(): void {
    this.interviewForm = {
      scheduledAt: null,
      durationMinutes: 60,
      type: '',
      meetingLink: '',
      interviewerName: '',
      interviewerEmail: '',
      notes: '',
    };
    this.showScheduleDialog.set(true);
  }

  onScheduleInterview(): void {
    const app = this.application();
    if (!app || !this.interviewForm.scheduledAt || !this.interviewForm.type) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Please fill in all required fields' });
      return;
    }
    if (this.interviewForm.scheduledAt <= new Date()) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Scheduled time must be in the future' });
      return;
    }

    this.schedulingInterview.set(true);
    this.interviewService.scheduleInterview({
      applicationId: app.id,
      scheduledAt: this.formatLocalDateTime(this.interviewForm.scheduledAt),
      duration: this.interviewForm.durationMinutes,
      interviewType: this.interviewForm.type,
      meetingLink: this.interviewForm.meetingLink || undefined,
      interviewerName: this.interviewForm.interviewerName || undefined,
      interviewerEmail: this.interviewForm.interviewerEmail || undefined,
    }).subscribe({
      next: (res) => {
        if (res.success) {
          this.interviews.update(list => [res.data, ...list]);
          this.showScheduleDialog.set(false);
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Interview scheduled successfully' });
        }
        this.schedulingInterview.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to schedule interview' });
        this.schedulingInterview.set(false);
      },
    });
  }

  private formatLocalDateTime(date: Date): string {
    const pad = (n: number): string => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  isCurrentOrPastStage(stage: string, currentStage: string): boolean {
    const currentIdx = STAGES.indexOf(currentStage);
    const stageIdx = STAGES.indexOf(stage);
    return currentIdx >= stageIdx;
  }

  isBeforeCurrentStage(stage: string, currentStage: string): boolean {
    const currentIdx = STAGES.indexOf(currentStage);
    const stageIdx = STAGES.indexOf(stage);
    return stageIdx < currentIdx;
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

  getInterviewTypeSeverity(type: string): TagSeverity {
    const map: Record<string, TagSeverity> = {
      PHONE: 'info',
      VIDEO: 'secondary',
      ONSITE: 'contrast',
    };
    return map[type] ?? 'info';
  }

  getInterviewStatusSeverity(status: string): TagSeverity {
    const map: Record<string, TagSeverity> = {
      SCHEDULED: 'info',
      COMPLETED: 'success',
      CANCELLED: 'danger',
      NO_SHOW: 'warn',
    };
    return map[status] ?? 'secondary';
  }

  getStars(rating?: number): boolean[] {
    if (!rating) return [];
    return Array.from({ length: 5 }, (_, i) => i < rating);
  }

  getResumeDownloadUrl(url?: string | null): string {
    if (!url) return '#';
    if (/^https?:\/\//i.test(url)) return url;
    const backendOrigin = new URL(environment.apiUrl).origin;
    return `${backendOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  onViewResume(url?: string | null): void {
    const downloadUrl = this.getResumeDownloadUrl(url);
    if (downloadUrl === '#') return;

    this.http.get(downloadUrl, { responseType: 'blob', headers: this.getResumeHeaders() }).subscribe({
      next: (blob) => {
        const objectUrl = window.URL.createObjectURL(blob);
        window.open(objectUrl, '_blank', 'noopener,noreferrer');
        setTimeout(() => window.URL.revokeObjectURL(objectUrl), 10000);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to open resume',
        });
      },
    });
  }

  onDownloadResume(url?: string | null, candidateName?: string): void {
    const downloadUrl = this.getResumeDownloadUrl(url);
    if (downloadUrl === '#') return;

    this.http.get(downloadUrl, { responseType: 'blob', headers: this.getResumeHeaders() }).subscribe({
      next: (blob) => {
        const objectUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = this.getResumeFilename(downloadUrl, candidateName);
        link.click();
        window.URL.revokeObjectURL(objectUrl);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to download resume',
        });
      },
    });
  }

  openMeetingLink(link?: string | null): void {
    if (!link) return;
    const target = /^https?:\/\//i.test(link) ? link : `https://${link}`;
    window.open(target, '_blank', 'noopener,noreferrer');
  }

  private getResumeHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    let headers = new HttpHeaders({ 'X-Tenant-ID': 'default' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  private getResumeFilename(downloadUrl: string, candidateName?: string): string {
    const fromPath = downloadUrl.split('?')[0].split('/').pop();
    if (fromPath) return fromPath;
    const safeName = (candidateName || 'candidate').toLowerCase().replace(/\s+/g, '-');
    return `${safeName}-resume.pdf`;
  }
}
