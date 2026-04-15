import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { AuthService } from '../../../core/services/auth.service';

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');
  if (password && confirmPassword && password.value !== confirmPassword.value) {
    confirmPassword.setErrors({ passwordsMismatch: true });
    return { passwordsMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputText,
    Password,
    Button,
    Card,
    Select,
    Toast,
  ],
  providers: [MessageService],
  styles: `
    :host { display:block; }
    .page-wrap { display:flex; align-items:center; justify-content:center; min-height:100vh; background:#f9fafb; padding:2rem 1rem; }
    .card-header { display:flex; flex-direction:column; align-items:center; padding:1.5rem 1.5rem .5rem; }
    .card-header i { font-size:2.5rem; color:#2563eb; margin-bottom:.75rem; }
    .card-header h1 { font-size:1.5rem; font-weight:700; color:#1f2937; margin:0; }
    .card-header p { font-size:.875rem; color:#6b7280; margin:.25rem 0 0; }
    .reg-form { display:flex; flex-direction:column; gap:1rem; padding:0 .5rem; }
    .name-row { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
    @media (max-width:480px) { .name-row { grid-template-columns:1fr; } }
    .field-group { display:flex; flex-direction:column; gap:.3rem; }
    .field-group label { font-size:.82rem; font-weight:600; color:#334155; }
    .field-group small { font-size:.75rem; color:#ef4444; }
    .login-link { text-align:center; font-size:.875rem; color:#4b5563; }
    .login-link a { color:#2563eb; font-weight:500; text-decoration:none; margin-left:.25rem; }
    .login-link a:hover { text-decoration:underline; }
  `,
  template: `
    <p-toast />
    <div class="page-wrap">
      <p-card styleClass="w-full" [style]="{'max-width':'32rem'}">
        <ng-template #header>
          <div class="card-header">
            <i class="pi pi-user-plus"></i>
            <h1>Create Account</h1>
            <p>Join our recruitment platform</p>
          </div>
        </ng-template>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="reg-form">
          <!-- Name Row -->
          <div class="name-row">
            <div class="field-group">
              <label for="firstName">First Name</label>
              <input pInputText id="firstName" formControlName="firstName" placeholder="First name" />
              @if (registerForm.controls.firstName.touched && registerForm.controls.firstName.errors) {
                <small>First name is required.</small>
              }
            </div>
            <div class="field-group">
              <label for="lastName">Last Name</label>
              <input pInputText id="lastName" formControlName="lastName" placeholder="Last name" />
              @if (registerForm.controls.lastName.touched && registerForm.controls.lastName.errors) {
                <small>Last name is required.</small>
              }
            </div>
          </div>

          <!-- Email -->
          <div class="field-group">
            <label for="email">Email</label>
            <input pInputText id="email" type="email" formControlName="email" placeholder="Enter your email" />
            @if (registerForm.controls.email.touched && registerForm.controls.email.errors) {
              <small>
                @if (registerForm.controls.email.errors['required']) { Email is required. }
                @else if (registerForm.controls.email.errors['email']) { Please enter a valid email address. }
              </small>
            }
          </div>

          <!-- Phone -->
          <div class="field-group">
            <label for="phone">Phone (optional)</label>
            <input pInputText id="phone" formControlName="phone" placeholder="Enter your phone number" />
          </div>

          <!-- Role -->
          <div class="field-group">
            <label for="role">Role</label>
            <p-select id="role" formControlName="role" [options]="roleOptions" optionLabel="label" optionValue="value" placeholder="Select a role" styleClass="w-full" />
          </div>

          <!-- Password -->
          <div class="field-group">
            <label for="password">Password</label>
            <p-password id="password" formControlName="password" placeholder="Create a password" [toggleMask]="true" styleClass="w-full" inputStyleClass="w-full" />
            @if (registerForm.controls.password.touched && registerForm.controls.password.errors) {
              <small>
                @if (registerForm.controls.password.errors['required']) { Password is required. }
                @else if (registerForm.controls.password.errors['minlength']) { Password must be at least 8 characters. }
              </small>
            }
          </div>

          <!-- Confirm Password -->
          <div class="field-group">
            <label for="confirmPassword">Confirm Password</label>
            <p-password id="confirmPassword" formControlName="confirmPassword" placeholder="Confirm your password" [toggleMask]="true" [feedback]="false" styleClass="w-full" inputStyleClass="w-full" />
            @if (registerForm.controls.confirmPassword.touched && registerForm.controls.confirmPassword.errors) {
              <small>
                @if (registerForm.controls.confirmPassword.errors['required']) { Please confirm your password. }
                @else if (registerForm.controls.confirmPassword.errors['passwordsMismatch']) { Passwords do not match. }
              </small>
            }
          </div>

          <!-- Submit -->
          <p-button type="submit" label="Create Account" icon="pi pi-user-plus" styleClass="w-full" [loading]="loading()" [disabled]="registerForm.invalid || loading()" />

          <!-- Login Link -->
          <div class="login-link">
            Already have an account?
              <a routerLink="/login">Sign in</a>
          </div>
        </form>
      </p-card>
    </div>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);

  loading = signal(false);

  roleOptions = [
    { label: 'Candidate', value: 'CANDIDATE' },
    { label: 'Recruiter', value: 'RECRUITER' },
  ];

  registerForm = this.fb.nonNullable.group(
    {
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      role: ['CANDIDATE', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatchValidator },
  );

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { confirmPassword, ...registerData } = this.registerForm.getRawValue();

    this.authService.register(registerData).subscribe({
      next: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Account Created',
          detail: 'Your account has been created successfully.',
          life: 3000,
        });
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Registration Failed',
          detail: err?.error?.message ?? 'Could not create account. Please try again.',
          life: 5000,
        });
      },
    });
  }
}
