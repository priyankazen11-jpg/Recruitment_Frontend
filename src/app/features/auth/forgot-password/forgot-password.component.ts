import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputText,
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
    .success-state { display:flex; flex-direction:column; align-items:center; gap:1rem; padding:.5rem .5rem 1rem; text-align:center; }
    .success-state i { font-size:3rem; color:#22c55e; }
    .success-state h2 { font-size:1.1rem; font-weight:600; color:#1f2937; margin:0; }
    .success-state p { font-size:.875rem; color:#6b7280; margin:0; }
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
            <i class="pi pi-lock"></i>
            <h1>Forgot Password</h1>
            <p>Enter your email and we'll send you a link to reset your password.</p>
          </div>
        </ng-template>

        @if (submitted()) {
          <div class="success-state">
            <i class="pi pi-check-circle"></i>
            <h2>Check Your Email</h2>
            <p>If an account exists for <strong>{{ forgotForm.controls.email.value }}</strong>, you will receive a password reset link shortly.</p>
          <p-button label="Back to Login" icon="pi pi-arrow-left" [text]="true" routerLink="/login" />
          </div>
        } @else {
          <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="auth-form">
            <div class="field-group">
              <label for="email">Email Address</label>
              <input pInputText id="email" type="email" formControlName="email" placeholder="Enter your registered email" />
              @if (forgotForm.controls.email.touched && forgotForm.controls.email.errors) {
                <small>
                  @if (forgotForm.controls.email.errors['required']) { Email is required. }
                  @else if (forgotForm.controls.email.errors['email']) { Please enter a valid email address. }
                </small>
              }
            </div>
            <p-button type="submit" label="Send Reset Link" icon="pi pi-envelope" styleClass="w-full" [loading]="loading()" [disabled]="forgotForm.invalid || loading()" />
            <div class="back-link">
          <a routerLink="/login"><i class="pi pi-arrow-left"></i> Back to Login</a>
            </div>
          </form>
        }
      </p-card>
    </div>
  `,
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);

  loading = signal(false);
  submitted = signal(false);

  forgotForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  onSubmit(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email } = this.forgotForm.getRawValue();

    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.loading.set(false);
        this.submitted.set(true);
        this.messageService.add({
          severity: 'success',
          summary: 'Email Sent',
          detail: 'Password reset instructions have been sent to your email.',
          life: 5000,
        });
      },
      error: (err) => {
        this.loading.set(false);
        // Still show success to prevent email enumeration
        this.submitted.set(true);
        this.messageService.add({
          severity: 'success',
          summary: 'Email Sent',
          detail: 'If an account exists, you will receive a password reset link.',
          life: 5000,
        });
      },
    });
  }
}
