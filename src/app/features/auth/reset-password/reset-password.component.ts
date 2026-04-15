import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Password } from 'primeng/password';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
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
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Password,
    Button,
    Card,
    Toast,
  ],
  providers: [MessageService],
  styles: `
    :host { display:block; }
    .page-wrap { display:flex; align-items:center; justify-content:center; min-height:100vh; background:#f9fafb; padding:1rem; }
    .card-hd { display:flex; flex-direction:column; align-items:center; padding:1.5rem 1.5rem .5rem; text-align:center; }
    .card-hd i { font-size:2.5rem; color:#2563eb; margin-bottom:.75rem; }
    .card-hd h1 { font-size:1.5rem; font-weight:700; color:#1f2937; margin:0; }
    .card-hd p { font-size:.875rem; color:#6b7280; margin:.25rem 0 0; }
    .invalid-state { display:flex; flex-direction:column; align-items:center; gap:1rem; padding:.5rem .5rem 1rem; text-align:center; }
    .invalid-state i { font-size:3rem; color:#f97316; }
    .invalid-state h2 { font-size:1.1rem; font-weight:600; color:#1f2937; margin:0; }
    .invalid-state p { font-size:.875rem; color:#6b7280; margin:0; }
    .auth-form { display:flex; flex-direction:column; gap:1.25rem; padding:0 .5rem; }
    .field-group { display:flex; flex-direction:column; gap:.3rem; }
    .field-group label { font-size:.82rem; font-weight:600; color:#334155; }
    .field-group small { font-size:.75rem; color:#ef4444; }
    .back-link { text-align:center; font-size:.875rem; }
    .back-link a { color:#2563eb; font-weight:500; text-decoration:none; display:inline-flex; align-items:center; gap:.25rem; }
    .back-link a:hover { text-decoration:underline; }
  `,
  template: `
    <p-toast />
    <div class="page-wrap">
      <p-card styleClass="w-full" [style]="{'max-width':'28rem'}">
        <ng-template #header>
          <div class="card-hd">
            <i class="pi pi-key"></i>
            <h1>Reset Password</h1>
            <p>Enter your new password below.</p>
          </div>
        </ng-template>

        @if (!token()) {
          <div class="invalid-state">
            <i class="pi pi-exclamation-triangle"></i>
            <h2>Invalid Reset Link</h2>
            <p>This password reset link is invalid or has expired. Please request a new one.</p>
          <p-button label="Request New Link" icon="pi pi-envelope" routerLink="/forgot-password" />
          </div>
        } @else {
          <form [formGroup]="resetForm" (ngSubmit)="onSubmit()" class="auth-form">
            <div class="field-group">
              <label for="password">New Password</label>
              <p-password id="password" formControlName="password" placeholder="Enter new password" [toggleMask]="true" styleClass="w-full" inputStyleClass="w-full" />
              @if (resetForm.controls.password.touched && resetForm.controls.password.errors) {
                <small>
                  @if (resetForm.controls.password.errors['required']) { Password is required. }
                  @else if (resetForm.controls.password.errors['minlength']) { Password must be at least 8 characters. }
                </small>
              }
            </div>
            <div class="field-group">
              <label for="confirmPassword">Confirm Password</label>
              <p-password id="confirmPassword" formControlName="confirmPassword" placeholder="Confirm new password" [toggleMask]="true" [feedback]="false" styleClass="w-full" inputStyleClass="w-full" />
              @if (resetForm.controls.confirmPassword.touched && resetForm.controls.confirmPassword.errors) {
                <small>
                  @if (resetForm.controls.confirmPassword.errors['required']) { Please confirm your password. }
                  @else if (resetForm.controls.confirmPassword.errors['passwordsMismatch']) { Passwords do not match. }
                </small>
              }
            </div>
            <p-button type="submit" label="Reset Password" icon="pi pi-check" styleClass="w-full" [loading]="loading()" [disabled]="resetForm.invalid || loading()" />
            <div class="back-link">
          <a routerLink="/login"><i class="pi pi-arrow-left"></i> Back to Login</a>
            </div>
          </form>
        }
      </p-card>
    </div>
  `,
})
export class ResetPasswordComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly messageService = inject(MessageService);

  loading = signal(false);
  token = signal<string | null>(null);

  resetForm = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatchValidator },
  );

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.token.set(params.get('token'));
    });
  }

  onSubmit(): void {
    if (this.resetForm.invalid || !this.token()) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { password } = this.resetForm.getRawValue();
    const token = this.token()!;

    this.authService.resetPassword(token, password).subscribe({
      next: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Password Reset',
          detail: 'Your password has been reset successfully. Please sign in.',
          life: 5000,
        });
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Reset Failed',
          detail: err?.error?.message ?? 'Could not reset password. The link may have expired.',
          life: 5000,
        });
      },
    });
  }
}
