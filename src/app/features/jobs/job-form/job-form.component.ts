import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { InputNumber } from 'primeng/inputnumber';
import { DatePicker } from 'primeng/datepicker';
import { JobService } from '../../../core/services/job.service';
import { Job, JobRequest } from '../../../core/models/job.model';

@Component({
  selector: 'app-job-form',
  standalone: true,
  imports: [
    Card, Button, InputText, Textarea, Select, InputNumber, DatePicker,
    ReactiveFormsModule, RouterLink,
  ],
  styles: `
    .page-hd { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.5rem; }
    .page-hd h1 { margin:0 0 .2rem; font-size:1.5rem; font-weight:700; color:#1e3a8a; }
    .page-hd p  { margin:0; color:#64748b; font-size:.875rem; }
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }
    .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:1.5rem; }
    .form-field { display:flex; flex-direction:column; gap:.3rem; }
    .form-field label { font-size:.82rem; font-weight:600; color:#334155; }
    .form-field small { font-size:.75rem; color:#dc2626; }
    .form-field small.hint { color:#94a3b8; }
    .span-2 { grid-column:span 2; }
    .form-actions { display:flex; align-items:center; justify-content:flex-end; gap:.75rem; margin-top:1.5rem; padding-top:1rem; border-top:1px solid #e2e8f0; }
    @media (max-width:640px) { .form-grid { grid-template-columns:1fr; } .span-2 { grid-column:span 1; } }
  `,
  template: `
    <div class="page-hd">
      <div>
        <h1>{{ isEditMode() ? 'Edit Job' : 'Create New Job' }}</h1>
        <p>{{ isEditMode() ? 'Update the job posting details' : 'Fill in the details to create a new job posting' }}</p>
      </div>
      <p-button label="Back to Jobs" icon="pi pi-arrow-left" [text]="true" severity="secondary" routerLink="/jobs" />
    </div>

    @if (loadingJob()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    } @else {
      <p-card>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <!-- Title -->
            <div class="form-field span-2">
              <label for="title">Job Title *</label>
              <input pInputText id="title" formControlName="title" placeholder="e.g. Senior Software Engineer" />
              @if (form.get('title')?.invalid && form.get('title')?.touched) {
                <small>Job title is required</small>
              }
            </div>

            <!-- Department -->
            <div class="form-field">
              <label for="department">Department *</label>
              <input pInputText id="department" formControlName="department" placeholder="e.g. Engineering" />
              @if (form.get('department')?.invalid && form.get('department')?.touched) {
                <small>Department is required</small>
              }
            </div>

            <!-- Location -->
            <div class="form-field">
              <label for="location">Location *</label>
              <input pInputText id="location" formControlName="location" placeholder="e.g. New York, NY / Remote" />
              @if (form.get('location')?.invalid && form.get('location')?.touched) {
                <small>Location is required</small>
              }
            </div>

            <!-- Employment Type -->
            <div class="form-field">
              <label for="employmentType">Employment Type *</label>
              <p-select
                id="employmentType"
                formControlName="employmentType"
                [options]="employmentTypes"
                optionLabel="label"
                optionValue="value"
                placeholder="Select type"
              />
              @if (form.get('employmentType')?.invalid && form.get('employmentType')?.touched) {
                <small>Employment type is required</small>
              }
            </div>

            <!-- Experience Level -->
            <div class="form-field">
              <label for="experienceLevel">Experience Level *</label>
              <p-select
                id="experienceLevel"
                formControlName="experienceLevel"
                [options]="experienceLevels"
                optionLabel="label"
                optionValue="value"
                placeholder="Select level"
              />
              @if (form.get('experienceLevel')?.invalid && form.get('experienceLevel')?.touched) {
                <small>Experience level is required</small>
              }
            </div>

            <!-- Salary Min -->
            <div class="form-field">
              <label for="salaryMin">Minimum Salary</label>
              <p-inputnumber id="salaryMin" formControlName="salaryMin" mode="currency" currency="USD" locale="en-US" placeholder="e.g. 80000" />
            </div>

            <!-- Salary Max -->
            <div class="form-field">
              <label for="salaryMax">Maximum Salary</label>
              <p-inputnumber id="salaryMax" formControlName="salaryMax" mode="currency" currency="USD" locale="en-US" placeholder="e.g. 120000" />
            </div>

            <!-- Deadline -->
            <div class="form-field">
              <label for="deadline">Application Deadline</label>
              <p-datepicker id="deadline" formControlName="deadline" [showIcon]="true" dateFormat="yy-mm-dd" placeholder="Select deadline" [minDate]="minDate" />
            </div>

            <!-- Required Skills -->
            <div class="form-field">
              <label for="requiredSkills">Required Skills</label>
              <input pInputText id="requiredSkills" formControlName="requiredSkills" placeholder="e.g. Java, Spring Boot, React (comma-separated)" />
              <small class="hint">Separate skills with commas</small>
            </div>

            <!-- Description -->
            <div class="form-field span-2">
              <label for="description">Job Description *</label>
              <textarea pTextarea id="description" formControlName="description" rows="8" placeholder="Describe the role, responsibilities, qualifications, and benefits..."></textarea>
              @if (form.get('description')?.invalid && form.get('description')?.touched) {
                <small>Description is required</small>
              }
            </div>
          </div>

          <div class="form-actions">
            <p-button label="Cancel" severity="secondary" [text]="true" routerLink="/jobs" />
            <p-button [label]="isEditMode() ? 'Update Job' : 'Create Job'" icon="pi pi-check" type="submit" [loading]="submitting()" [disabled]="form.invalid" />
          </div>
        </form>
      </p-card>
    }
  `,
})
export class JobFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly jobService = inject(JobService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  isEditMode = signal(false);
  loadingJob = signal(false);
  submitting = signal(false);
  jobId = signal<string | null>(null);
  minDate = new Date();

  employmentTypes = [
    { label: 'Full Time', value: 'FULL_TIME' },
    { label: 'Part Time', value: 'PART_TIME' },
    { label: 'Contract', value: 'CONTRACT' },
    { label: 'Internship', value: 'INTERNSHIP' },
  ];

  experienceLevels = [
    { label: 'Entry Level', value: 'ENTRY' },
    { label: 'Mid Level', value: 'MID' },
    { label: 'Senior Level', value: 'SENIOR' },
    { label: 'Lead', value: 'LEAD' },
    { label: 'Executive', value: 'EXECUTIVE' },
  ];

  form: FormGroup = this.fb.group({
    title: ['', Validators.required],
    department: ['', Validators.required],
    location: ['', Validators.required],
    employmentType: ['', Validators.required],
    experienceLevel: ['', Validators.required],
    salaryMin: [null],
    salaryMax: [null],
    description: ['', Validators.required],
    requiredSkills: [''],
    deadline: [null],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.jobId.set(id);
      this.loadJob(id);
    }
  }

  private loadJob(id: string): void {
    this.loadingJob.set(true);
    this.jobService.getJobById(id).subscribe({
      next: (res) => {
        if (res.success) {
          this.populateForm(res.data);
        }
        this.loadingJob.set(false);
      },
      error: () => this.loadingJob.set(false),
    });
  }

  private populateForm(job: Job): void {
    this.form.patchValue({
      title: job.title,
      department: job.department,
      location: job.location,
      employmentType: job.employmentType,
      experienceLevel: job.experienceLevel,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      description: job.description,
      requiredSkills: job.requiredSkills ?? '',
      deadline: job.deadline ? new Date(job.deadline) : null,
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const formValue = this.form.getRawValue();

    const request: JobRequest = {
      title: formValue.title,
      department: formValue.department,
      location: formValue.location,
      employmentType: formValue.employmentType,
      experienceLevel: formValue.experienceLevel,
      salaryMin: formValue.salaryMin ?? undefined,
      salaryMax: formValue.salaryMax ?? undefined,
      description: formValue.description,
      requiredSkills: formValue.requiredSkills || undefined,
      deadline: formValue.deadline
        ? this.formatDate(formValue.deadline)
        : undefined,
    };

    const request$ = this.isEditMode()
      ? this.jobService.updateJob(this.jobId()!, request)
      : this.jobService.createJob(request);

    request$.subscribe({
      next: (res) => {
        if (res.success) {
          this.router.navigate(['/jobs']);
        }
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false),
    });
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
