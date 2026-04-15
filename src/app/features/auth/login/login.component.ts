import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { Button } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputText,
    Password,
    Button,
    Toast,
  ],
  providers: [MessageService],
  template: `
    <p-toast />

    <div class="login-page">
      <!-- Left panel - branding -->
      <div class="login-brand-panel">
        <div class="brand-content">
          <div class="brand-logo">
            <i class="pi pi-briefcase"></i>
          </div>
          <h1 class="brand-title">TalentFlow</h1>
          <p class="brand-subtitle">Recruitment Management System</p>
          <div class="brand-features">
            <div class="feature-item">
              <i class="pi pi-check-circle"></i>
              <span>Streamline hiring workflows</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-check-circle"></i>
              <span>Track candidates effortlessly</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-check-circle"></i>
              <span>Data-driven recruitment insights</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right panel - form -->
      <div class="login-form-panel">
        <div class="login-form-wrapper">
          <div class="form-header">
            <h2>Welcome Back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">

            <div class="field">
              <label for="email">Email Address</label>
              <span class="p-input-icon-left input-wrapper">
                <i class="pi pi-envelope input-icon"></i>
                <input
                  pInputText
                  id="email"
                  type="email"
                  formControlName="email"
                  placeholder="you@example.com"
                  [class.ng-invalid]="loginForm.controls.email.invalid && loginForm.controls.email.touched"
                  [class.ng-dirty]="loginForm.controls.email.dirty"
                />
              </span>
              @if (loginForm.controls.email.touched && loginForm.controls.email.errors) {
                <small class="field-error">
                  @if (loginForm.controls.email.errors['required']) { Email is required. }
                  @else if (loginForm.controls.email.errors['email']) { Enter a valid email. }
                </small>
              }
            </div>

            <div class="field">
              <label for="password">Password</label>
              <p-password
                id="password"
                formControlName="password"
                placeholder="Enter your password"
                [toggleMask]="true"
                [feedback]="false"
                styleClass="w-full"
                inputStyleClass="w-full"
              />
              @if (loginForm.controls.password.touched && loginForm.controls.password.errors) {
                <small class="field-error">Password is required.</small>
              }
            </div>

            <div class="forgot-link">
              <a routerLink="/forgot-password">Forgot password?</a>
            </div>

            <p-button
              type="submit"
              label="Sign In"
              icon="pi pi-sign-in"
              styleClass="w-full signin-btn"
              [loading]="loading()"
              [disabled]="loginForm.invalid || loading()"
            />

            <div class="register-link">
              Don't have an account?
              <a routerLink="/register">Create one</a>
            </div>

          </form>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }

    .login-page {
      display: flex;
      min-height: 100vh;
    }

    /* ── Brand panel ── */
    .login-brand-panel {
      display: none;
      flex: 0 0 42%;
      background: linear-gradient(160deg, #1e3a8a 0%, #1d4ed8 50%, #2563eb 100%);
      position: relative;
      overflow: hidden;
    }
    .login-brand-panel::before {
      content: '';
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 20% 80%, rgba(96,165,250,.25) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(147,197,253,.2) 0%, transparent 50%);
    }
    @media (min-width: 900px) {
      .login-brand-panel { display: flex; align-items: center; justify-content: center; }
    }

    .brand-content {
      position: relative;
      z-index: 1;
      text-align: center;
      color: white;
      padding: 2rem;
    }
    .brand-logo {
      width: 72px; height: 72px;
      background: rgba(255,255,255,.15);
      border-radius: 20px;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 1.25rem;
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,.2);
    }
    .brand-logo i { font-size: 2rem; color: white; }
    .brand-title { font-size: 2rem; font-weight: 800; margin: 0 0 .4rem; letter-spacing: -0.5px; }
    .brand-subtitle { font-size: .95rem; opacity: .8; margin: 0 0 2.5rem; }

    .brand-features { display: flex; flex-direction: column; gap: .85rem; text-align: left; }
    .feature-item {
      display: flex; align-items: center; gap: .75rem;
      background: rgba(255,255,255,.1);
      padding: .7rem 1rem;
      border-radius: .5rem;
      font-size: .9rem;
      border: 1px solid rgba(255,255,255,.1);
    }
    .feature-item i { font-size: 1rem; color: #93c5fd; flex-shrink: 0; }

    /* ── Form panel ── */
    .login-form-panel {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f0f7ff;
      padding: 2rem 1.25rem;
    }
    .login-form-wrapper {
      width: 100%;
      max-width: 420px;
      background: white;
      border-radius: 1rem;
      padding: 2.5rem 2rem;
      box-shadow: 0 4px 24px rgba(37,99,235,.1), 0 1px 4px rgba(37,99,235,.06);
      border: 1px solid #dbeafe;
    }

    .form-header { text-align: center; margin-bottom: 2rem; }
    .form-header h2 {
      margin: 0 0 .35rem;
      font-size: 1.6rem;
      font-weight: 700;
      color: #1e3a8a;
    }
    .form-header p { margin: 0; color: #64748b; font-size: .9rem; }

    .login-form { display: flex; flex-direction: column; gap: 1.25rem; }

    .field { display: flex; flex-direction: column; gap: .4rem; }
    .field label { font-size: .85rem; font-weight: 600; color: #334155; }

    .input-wrapper { display: flex; align-items: center; position: relative; width: 100%; }
    .input-icon { position: absolute; left: .85rem; color: #94a3b8; z-index: 1; font-size: .9rem; }
    .input-wrapper input { padding-left: 2.5rem !important; width: 100%; }

    .field-error { color: #dc2626; font-size: .78rem; }

    .forgot-link { text-align: right; margin-top: -.25rem; }
    .forgot-link a { font-size: .83rem; color: #2563eb; text-decoration: none; font-weight: 500; }
    .forgot-link a:hover { text-decoration: underline; }

    .register-link { text-align: center; font-size: .875rem; color: #64748b; }
    .register-link a { color: #2563eb; font-weight: 600; text-decoration: none; margin-left: .25rem; }
    .register-link a:hover { text-decoration: underline; }
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);

  loading = signal(false);

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email, password } = this.loginForm.getRawValue();

    this.authService.login({ email, password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Login Failed',
          detail: err?.error?.message ?? 'Invalid email or password. Please try again.',
          life: 5000,
        });
      },
    });
  }
}
