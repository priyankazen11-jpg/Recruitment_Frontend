import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { InputNumber } from 'primeng/inputnumber';
import { Checkbox } from 'primeng/checkbox';
import { Dialog } from 'primeng/dialog';
import { FileUpload } from 'primeng/fileupload';
import { Divider } from 'primeng/divider';
import { Tag } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { CandidateService } from '../../core/services/candidate.service';
import { AuthService } from '../../core/services/auth.service';
import { CandidateProfile, Education, Experience } from '../../core/models/candidate.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DatePipe,
    Tabs, TabList, Tab, TabPanels, TabPanel,
    Card, Button, InputText, Textarea, InputNumber, Checkbox,
    Dialog, FileUpload, Divider, Tag, Toast,
  ],
  providers: [MessageService],
  styles: `
    .page-hd h1 { font-size:1.5rem; font-weight:700; color:#1e3a8a; margin:0 0 .2rem; }
    .page-hd p  { color:#64748b; font-size:.875rem; margin:0 0 1.25rem; }
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }

    /* Forms inside cards */
    .profile-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-bottom:1rem; }
    .form-field { display:flex; flex-direction:column; gap:.3rem; }
    .form-field label { font-size:.82rem; font-weight:600; color:#334155; }
    .span-2 { grid-column:span 2; }
    @media (max-width:640px) { .profile-form-grid { grid-template-columns:1fr; } .span-2 { grid-column:span 1; } }

    /* Section header inside card */
    .section-hd { display:flex; align-items:center; justify-content:space-between; margin-bottom:1rem; }
    .section-hd h2 { margin:0; font-size:1.1rem; font-weight:700; color:#1e3a8a; }

    /* Education/Experience entry */
    .entry-row { display:flex; align-items:flex-start; justify-content:space-between; }
    .entry-body h3 { margin:0 0 .15rem; font-size:.95rem; font-weight:600; color:#1f2937; }
    .entry-body .company { color:var(--primary-color); font-weight:500; font-size:.875rem; margin:.1rem 0; }
    .entry-body .meta { color:#6b7280; font-size:.8rem; margin:.1rem 0; }
    .entry-actions { display:flex; gap:.25rem; flex-shrink:0; }

    /* Resume block */
    .resume-current { display:flex; align-items:center; justify-content:space-between; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:.5rem; padding:1rem; margin-bottom:1rem; }
    .resume-actions { display:flex; align-items:center; gap:.5rem; }
    .resume-none { background:#f9fafb; border:1px dashed #d1d5db; border-radius:.5rem; padding:1.5rem; text-align:center; color:#9ca3af; margin-bottom:1rem; }
    .resume-none i { font-size:2rem; display:block; margin-bottom:.5rem; }

    /* Empty state */
    .empty-tab { text-align:center; padding:2.5rem 1rem; color:#9ca3af; }
    .empty-tab i { font-size:2.5rem; display:block; margin-bottom:.5rem; }

    /* Non-candidate message */
    .no-access { display:flex; flex-direction:column; align-items:center; justify-content:center; height:16rem; color:#9ca3af; gap:.75rem; text-align:center; }
    .no-access i { font-size:3rem; }
    .no-access p { font-size:1.1rem; font-weight:500; color:#64748b; }

    /* Dialog form */
    :host ::ng-deep .p-dialog .form-grid-dialog { display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-bottom:.5rem; }
    :host ::ng-deep .p-dialog .form-field { display:flex; flex-direction:column; gap:.3rem; }
    :host ::ng-deep .p-dialog .form-field label { font-size:.82rem; font-weight:600; color:#334155; }
    :host ::ng-deep .p-dialog .span-2 { grid-column:span 2; }
    :host ::ng-deep .p-dialog .dialog-actions { display:flex; justify-content:flex-end; gap:.5rem; margin-top:1rem; padding-top:.75rem; border-top:1px solid #e2e8f0; }
    @media (max-width:540px) {
      :host ::ng-deep .p-dialog .form-grid-dialog { grid-template-columns:1fr; }
      :host ::ng-deep .p-dialog .span-2 { grid-column:span 1; }
    }
  `,
  template: `
    <p-toast />

    <div class="page-hd">
      <h1>My Profile</h1>
      <p>Manage your profile information</p>
    </div>

    @if (loading()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    }

    @if (!loading() && isActualCandidate()) {
      <p-tabs [(value)]="activeTabValue">
        <p-tablist>
          <p-tab value="0">Personal Info</p-tab>
          <p-tab value="1">Education</p-tab>
          <p-tab value="2">Experience</p-tab>
          <p-tab value="3">Resume</p-tab>
        </p-tablist>

        <p-tabpanels>
          <!-- Tab 1: Personal Info -->
          <p-tabpanel value="0">
            <p-card styleClass="mt-4">
              <form [formGroup]="personalForm" (ngSubmit)="savePersonalInfo()">
                <div class="profile-form-grid">
                  <div class="form-field"><label>Headline</label><input pInputText formControlName="headline" placeholder="e.g. Senior Software Engineer" /></div>
                  <div class="form-field"><label>Current Company</label><input pInputText formControlName="currentCompany" placeholder="Current company" /></div>
                  <div class="form-field"><label>Current Title</label><input pInputText formControlName="currentTitle" placeholder="Current job title" /></div>
                  <div class="form-field"><label>Experience Years</label><p-inputnumber formControlName="experienceYears" [min]="0" [max]="50" placeholder="Years of experience" /></div>
                  <div class="form-field"><label>City</label><input pInputText formControlName="city" placeholder="City" /></div>
                  <div class="form-field"><label>State</label><input pInputText formControlName="state" placeholder="State" /></div>
                  <div class="form-field"><label>Country</label><input pInputText formControlName="country" placeholder="Country" /></div>
                  <div class="form-field"><label>Portfolio URL</label><input pInputText formControlName="portfolioUrl" placeholder="https://yourportfolio.com" /></div>
                  <div class="form-field"><label>LinkedIn URL</label><input pInputText formControlName="linkedinUrl" placeholder="https://linkedin.com/in/you" /></div>
                  <div class="form-field"><label>GitHub URL</label><input pInputText formControlName="githubUrl" placeholder="https://github.com/you" /></div>
                  <div class="form-field span-2"><label>Summary</label><textarea pTextarea formControlName="summary" rows="4" placeholder="A brief professional summary about yourself..."></textarea></div>
                  <div class="form-field span-2"><label>Skills (comma-separated)</label><input pInputText formControlName="skills" placeholder="e.g. Angular, TypeScript, Java, Spring Boot" /></div>
                </div>
                <div style="display:flex;justify-content:flex-end;margin-top:1rem;">
                  <p-button label="Save Changes" icon="pi pi-save" type="submit" [loading]="savingPersonal()" [disabled]="personalForm.invalid" />
                </div>
              </form>
            </p-card>
          </p-tabpanel>

          <!-- Tab 2: Education -->
          <p-tabpanel value="1">
            <p-card styleClass="mt-4">
              <div class="section-hd">
                <h2>Education</h2>
                <p-button label="Add Education" icon="pi pi-plus" (onClick)="openEducationDialog()" />
              </div>
              @if (educations().length === 0) {
                <div class="empty-tab"><i class="pi pi-graduation-cap"></i><p>No education records added yet</p></div>
              }
              <div class="space-y-4">
                @for (edu of educations(); track edu.id; let last = $last) {
                  <div>
                    <div class="entry-row">
                      <div class="entry-body">
                        <h3>{{ edu.degree }}</h3>
                        <p class="company">{{ edu.institution }}</p>
                        <p class="meta">{{ edu.fieldOfStudy }}</p>
                        @if (edu.grade) { <p class="meta">Grade: {{ edu.grade }}</p> }
                        <p class="meta">{{ edu.startDate | date:'MMM yyyy' }} — {{ edu.endDate ? (edu.endDate | date:'MMM yyyy') : 'Present' }}</p>
                      </div>
                      <div class="entry-actions">
                        <p-button icon="pi pi-pencil" [text]="true" severity="secondary" pTooltip="Edit" (onClick)="openEducationDialog(edu)" />
                        <p-button icon="pi pi-trash" [text]="true" severity="danger" pTooltip="Delete" (onClick)="deleteEducation(edu)" />
                      </div>
                    </div>
                    @if (!last) { <p-divider /> }
                  </div>
                }
              </div>
            </p-card>
          </p-tabpanel>

          <!-- Tab 3: Experience -->
          <p-tabpanel value="2">
            <p-card styleClass="mt-4">
              <div class="section-hd">
                <h2>Work Experience</h2>
                <p-button label="Add Experience" icon="pi pi-plus" (onClick)="openExperienceDialog()" />
              </div>
              @if (experiences().length === 0) {
                <div class="empty-tab"><i class="pi pi-briefcase"></i><p>No experience records added yet</p></div>
              }
              <div class="space-y-4">
                @for (exp of experiences(); track exp.id; let last = $last) {
                  <div>
                    <div class="entry-row">
                      <div class="entry-body">
                        <h3>{{ exp.title }}</h3>
                        <p class="company">{{ exp.company }}</p>
                        @if (exp.location) { <p class="meta"><i class="pi pi-map-marker" style="font-size:.7rem;margin-right:.2rem;"></i>{{ exp.location }}</p> }
                        <p class="meta">{{ exp.startDate | date:'MMM yyyy' }} — {{ exp.current ? 'Present' : (exp.endDate | date:'MMM yyyy') }}</p>
                        @if (exp.current) { <p-tag value="Current" severity="success" styleClass="text-xs mt-1" /> }
                        @if (exp.description) { <p class="meta" style="margin-top:.4rem;line-height:1.5;">{{ exp.description }}</p> }
                      </div>
                      <div class="entry-actions">
                        <p-button icon="pi pi-pencil" [text]="true" severity="secondary" pTooltip="Edit" (onClick)="openExperienceDialog(exp)" />
                        <p-button icon="pi pi-trash" [text]="true" severity="danger" pTooltip="Delete" (onClick)="deleteExperience(exp)" />
                      </div>
                    </div>
                    @if (!last) { <p-divider /> }
                  </div>
                }
              </div>
            </p-card>
          </p-tabpanel>

          <!-- Tab 4: Resume -->
          <p-tabpanel value="3">
            <p-card styleClass="mt-4">
              <h2 style="font-size:1.1rem;font-weight:700;color:#1e3a8a;margin:0 0 1rem;">Resume</h2>
              @if (profile()?.resumeUrl || profile()?.resumePath) {
                <div class="resume-current">
                  <div style="display:flex;align-items:center;gap:.5rem;color:#15803d;">
                    <i class="pi pi-file-pdf" style="font-size:1.5rem;"></i>
                    <span class="font-medium">Resume uploaded</span>
                  </div>
                  <div class="resume-actions">
                    <p-button
                      label="View"
                      icon="pi pi-eye"
                      severity="contrast"
                      [outlined]="true"
                      size="small"
                      (onClick)="onViewResume(profile()!.resumeUrl || profile()!.resumePath)"
                    />
                    <p-button
                      label="Download"
                      icon="pi pi-download"
                      severity="secondary"
                      size="small"
                      (onClick)="onDownloadResume(profile()!.resumeUrl || profile()!.resumePath, profile()!.firstName + '-' + profile()!.lastName)"
                    />
                  </div>
                </div>
              } @else {
                <div class="resume-none"><i class="pi pi-upload"></i><p>No resume uploaded yet</p></div>
              }
              <p-fileupload mode="advanced" chooseLabel="Choose Resume" uploadLabel="Upload" cancelLabel="Cancel" accept=".pdf,.doc,.docx" [maxFileSize]="5000000" (onSelect)="onResumeSelect($event)" (onUpload)="onResumeUpload($event)">
                <ng-template #empty>
                  <div style="text-align:center;color:#9ca3af;padding:1rem;">
                    <i class="pi pi-cloud-upload" style="font-size:2rem;display:block;margin-bottom:.5rem;"></i>
                    <p>Drag and drop your resume here (PDF, DOC, DOCX — max 5MB)</p>
                  </div>
                </ng-template>
              </p-fileupload>
            </p-card>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>
    }

    @if (!loading() && !isActualCandidate()) {
      <div class="no-access">
        <i class="pi pi-lock"></i>
        <p>Profile management is available for candidates only</p>
      </div>
    }

    <!-- Education Dialog -->
    <p-dialog [(visible)]="educationDialogVisible" [modal]="true" [style]="{ width: '520px' }" [header]="selectedEducation() ? 'Edit Education' : 'Add Education'" [draggable]="false">
      <form [formGroup]="educationForm" (ngSubmit)="saveEducation()">
        <div class="form-grid-dialog" style="margin-top:.5rem;">
          <div class="form-field span-2"><label>Institution *</label><input pInputText formControlName="institution" placeholder="University or school name" /></div>
          <div class="form-field"><label>Degree *</label><input pInputText formControlName="degree" placeholder="e.g. Bachelor's" /></div>
          <div class="form-field"><label>Field of Study *</label><input pInputText formControlName="fieldOfStudy" placeholder="e.g. Computer Science" /></div>
          <div class="form-field"><label>Start Date *</label><input pInputText formControlName="startDate" type="date" /></div>
          <div class="form-field"><label>End Date</label><input pInputText formControlName="endDate" type="date" /></div>
          <div class="form-field span-2"><label>Grade / GPA</label><input pInputText formControlName="grade" placeholder="e.g. 3.8 / 4.0" /></div>
        </div>
        <div class="dialog-actions">
          <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="educationDialogVisible = false" />
          <p-button [label]="selectedEducation() ? 'Save Changes' : 'Add Education'" icon="pi pi-save" type="submit" [loading]="savingEducation()" [disabled]="educationForm.invalid" />
        </div>
      </form>
    </p-dialog>

    <!-- Experience Dialog -->
    <p-dialog [(visible)]="experienceDialogVisible" [modal]="true" [style]="{ width: '560px' }" [header]="selectedExperience() ? 'Edit Experience' : 'Add Experience'" [draggable]="false">
      <form [formGroup]="experienceForm" (ngSubmit)="saveExperience()">
        <div class="form-grid-dialog" style="margin-top:.5rem;">
          <div class="form-field"><label>Company *</label><input pInputText formControlName="company" placeholder="Company name" /></div>
          <div class="form-field"><label>Title *</label><input pInputText formControlName="title" placeholder="Job title" /></div>
          <div class="form-field"><label>Location</label><input pInputText formControlName="location" placeholder="City, Country" /></div>
          <div class="form-field"><label>Start Date *</label><input pInputText formControlName="startDate" type="date" /></div>
          <div class="form-field"><label>End Date</label><input pInputText formControlName="endDate" type="date" [disabled]="experienceForm.get('current')?.value" /></div>
          <div class="form-field" style="display:flex;flex-direction:row;align-items:center;gap:.5rem;">
            <p-checkbox formControlName="current" [binary]="true" inputId="currentJob" />
            <label for="currentJob" style="cursor:pointer;font-weight:400;">I currently work here</label>
          </div>
          <div class="form-field span-2"><label>Description</label><textarea pTextarea formControlName="description" rows="3" placeholder="Describe your role and responsibilities..."></textarea></div>
        </div>
        <div class="dialog-actions">
          <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="experienceDialogVisible = false" />
          <p-button [label]="selectedExperience() ? 'Save Changes' : 'Add Experience'" icon="pi pi-save" type="submit" [loading]="savingExperience()" [disabled]="experienceForm.invalid" />
        </div>
      </form>
    </p-dialog>
  `,
})
export class ProfileComponent implements OnInit {
  private readonly candidateService = inject(CandidateService);
  private readonly messageService = inject(MessageService);
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  profile = signal<CandidateProfile | null>(null);
  activeTab = signal(0);
  loading = signal(false);
  savingPersonal = signal(false);
  savingEducation = signal(false);
  savingExperience = signal(false);

  educations = signal<Education[]>([]);
  experiences = signal<Experience[]>([]);

  selectedEducation = signal<Education | null>(null);
  selectedExperience = signal<Experience | null>(null);

  educationDialogVisible = false;
  experienceDialogVisible = false;

  activeTabValue = '0';

  personalForm: FormGroup = this.fb.group({
    headline: [''],
    summary: [''],
    currentCompany: [''],
    currentTitle: [''],
    city: [''],
    state: [''],
    country: [''],
    experienceYears: [null],
    portfolioUrl: [''],
    linkedinUrl: [''],
    githubUrl: [''],
    skills: [''],
  });

  educationForm: FormGroup = this.fb.group({
    institution: ['', Validators.required],
    degree: ['', Validators.required],
    fieldOfStudy: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: [''],
    grade: [''],
  });

  experienceForm: FormGroup = this.fb.group({
    company: ['', Validators.required],
    title: ['', Validators.required],
    location: [''],
    startDate: ['', Validators.required],
    endDate: [''],
    current: [false],
    description: [''],
  });

  isActualCandidate = signal(false);

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading.set(true);
    this.candidateService.getMyProfile().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.profile.set(res.data);
          this.educations.set(res.data.educations ?? []);
          this.experiences.set(res.data.experiences ?? []);
          this.patchPersonalForm(res.data);
          this.isActualCandidate.set(true);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  patchPersonalForm(data: CandidateProfile): void {
    this.personalForm.patchValue({
      headline: data.headline ?? '',
      summary: data.summary ?? '',
      currentCompany: data.currentCompany ?? '',
      currentTitle: data.currentTitle ?? '',
      city: data.city ?? '',
      state: data.state ?? '',
      country: data.country ?? '',
      experienceYears: data.experienceYears ?? null,
      portfolioUrl: data.portfolioUrl ?? '',
      linkedinUrl: data.linkedinUrl ?? '',
      githubUrl: data.githubUrl ?? '',
      skills: data.skills ?? '',
    });
  }

  savePersonalInfo(): void {
    if (this.personalForm.invalid) return;
    this.savingPersonal.set(true);
    this.candidateService.updateProfile(this.personalForm.value).subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Profile updated successfully' });
          if (res.data) this.profile.set(res.data);
        }
        this.savingPersonal.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update profile' });
        this.savingPersonal.set(false);
      },
    });
  }

  openEducationDialog(edu?: Education): void {
    this.selectedEducation.set(edu ?? null);
    this.educationForm.reset();
    if (edu) {
      this.educationForm.patchValue(edu);
    }
    this.educationDialogVisible = true;
  }

  saveEducation(): void {
    if (this.educationForm.invalid) return;
    this.savingEducation.set(true);
    const existing = this.selectedEducation();
    const request = this.educationForm.value;

    const obs = existing
      ? this.candidateService.updateEducation(existing.id, request)
      : this.candidateService.addEducation(request);

    obs.subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: `Education ${existing ? 'updated' : 'added'}` });
          this.educationDialogVisible = false;
          this.loadProfile();
        }
        this.savingEducation.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save education' });
        this.savingEducation.set(false);
      },
    });
  }

  deleteEducation(edu: Education): void {
    if (!confirm(`Delete education at ${edu.institution}?`)) return;
    this.candidateService.deleteEducation(edu.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Education removed' });
          this.loadProfile();
        }
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete education' });
      },
    });
  }

  openExperienceDialog(exp?: Experience): void {
    this.selectedExperience.set(exp ?? null);
    this.experienceForm.reset({ current: false });
    if (exp) {
      this.experienceForm.patchValue(exp);
    }
    this.experienceDialogVisible = true;
  }

  saveExperience(): void {
    if (this.experienceForm.invalid) return;
    this.savingExperience.set(true);
    const existing = this.selectedExperience();
    const request = this.experienceForm.value;

    const obs = existing
      ? this.candidateService.updateExperience(existing.id, request)
      : this.candidateService.addExperience(request);

    obs.subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: `Experience ${existing ? 'updated' : 'added'}` });
          this.experienceDialogVisible = false;
          this.loadProfile();
        }
        this.savingExperience.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save experience' });
        this.savingExperience.set(false);
      },
    });
  }

  deleteExperience(exp: Experience): void {
    if (!confirm(`Delete experience at ${exp.company}?`)) return;
    this.candidateService.deleteExperience(exp.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Experience removed' });
          this.loadProfile();
        }
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete experience' });
      },
    });
  }

  onResumeSelect(event: any): void {
    const file: File = event.files[0];
    if (!file) return;
    this.candidateService.uploadResume(file).subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({ severity: 'success', summary: 'Uploaded', detail: 'Resume uploaded successfully' });
          this.loadProfile();
        }
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to upload resume' });
      },
    });
  }

  onResumeUpload(event: any): void {
    // Handled by onResumeSelect for custom upload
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
