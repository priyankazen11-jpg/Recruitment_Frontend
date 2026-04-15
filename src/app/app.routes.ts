import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent)
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'jobs',
        loadComponent: () =>
          import('./features/jobs/job-list/job-list.component').then(m => m.JobListComponent)
      },
      {
        path: 'jobs/create',
        loadComponent: () =>
          import('./features/jobs/job-form/job-form.component').then(m => m.JobFormComponent),
        canActivate: [roleGuard],
        data: { roles: ['ROLE_RECRUITER', 'ROLE_ADMIN'] }
      },
      {
        path: 'jobs/edit/:id',
        loadComponent: () =>
          import('./features/jobs/job-form/job-form.component').then(m => m.JobFormComponent),
        canActivate: [roleGuard],
        data: { roles: ['ROLE_RECRUITER', 'ROLE_ADMIN'] }
      },
      {
        path: 'jobs/:id',
        loadComponent: () =>
          import('./features/jobs/job-detail/job-detail.component').then(m => m.JobDetailComponent)
      },
      {
        path: 'applications',
        loadComponent: () =>
          import('./features/applications/application-list/application-list.component').then(m => m.ApplicationListComponent)
      },
      {
        path: 'my-applications',
        loadComponent: () =>
          import('./features/applications/application-list/application-list.component').then(m => m.ApplicationListComponent)
      },
      {
        path: 'applications/:id',
        loadComponent: () =>
          import('./features/applications/application-detail/application-detail.component').then(m => m.ApplicationDetailComponent)
      },
      {
        path: 'pipeline',
        loadComponent: () =>
          import('./features/pipeline/pipeline.component').then(m => m.PipelineComponent),
        canActivate: [roleGuard],
        data: { roles: ['ROLE_RECRUITER', 'ROLE_ADMIN'] }
      },
      {
        path: 'pipeline/:jobId',
        loadComponent: () =>
          import('./features/pipeline/pipeline.component').then(m => m.PipelineComponent),
        canActivate: [roleGuard],
        data: { roles: ['ROLE_RECRUITER', 'ROLE_ADMIN'] }
      },
      {
        path: 'interviews',
        loadComponent: () =>
          import('./features/interviews/interview-list.component').then(m => m.InterviewListComponent)
      },
      {
        path: 'candidates',
        loadComponent: () =>
          import('./features/candidates/candidate-list/candidate-list.component').then(m => m.CandidateListComponent),
        canActivate: [roleGuard],
        data: { roles: ['ROLE_RECRUITER', 'ROLE_ADMIN'] }
      },
      {
        path: 'candidates/:id',
        loadComponent: () =>
          import('./features/candidates/candidate-profile/candidate-profile.component').then(m => m.CandidateProfileComponent)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
        path: 'admin/users',
        loadComponent: () =>
          import('./features/admin/user-management/user-management.component').then(m => m.UserManagementComponent),
        canActivate: [roleGuard],
        data: { roles: ['ROLE_ADMIN'] }
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notification-list.component').then(m => m.NotificationListComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
