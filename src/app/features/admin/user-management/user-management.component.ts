import { Component, inject, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { Select } from 'primeng/select';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { forkJoin } from 'rxjs';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/user.model';

interface RoleOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    ReactiveFormsModule, FormsModule, DatePipe,
    TableModule, Button, Tag, Select, Dialog,
    InputText, ToggleSwitch, Toast,
  ],
  providers: [MessageService],
  styles: `
    .page-hd { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:1.5rem; }
    .page-hd h1 { margin:0 0 .2rem; font-size:1.5rem; font-weight:700; color:#1e3a8a; }
    .page-hd p  { margin:0; color:#64748b; font-size:.875rem; }
    .loading-wrap { display:flex; align-items:center; justify-content:center; height:16rem; }
    .loading-wrap i { font-size:2.25rem; color:#2563eb; }
    .role-wrap { display:flex; flex-wrap:wrap; gap:.25rem; }
    .action-row { display:flex; align-items:center; justify-content:center; gap:.25rem; }
    .empty-wrap { display:flex; flex-direction:column; align-items:center; gap:.5rem; color:#6b7280; }
    .empty-wrap i { font-size:2.25rem; }
    .header-actions { display:flex; align-items:center; gap:.5rem; flex-wrap:wrap; }

    /* Edit dialog form */
    :host ::ng-deep .p-dialog .dialog-form { padding:.5rem 0; }
    :host ::ng-deep .p-dialog .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-bottom:1rem; }
    :host ::ng-deep .p-dialog .form-field { display:flex; flex-direction:column; gap:.3rem; }
    :host ::ng-deep .p-dialog .form-field label { font-size:.82rem; font-weight:600; color:#334155; }
    :host ::ng-deep .p-dialog .toggle-row { display:flex; align-items:center; gap:.75rem; margin-bottom:1rem; }
    :host ::ng-deep .p-dialog .dialog-actions { display:flex; justify-content:flex-end; gap:.5rem; }
    :host ::ng-deep .p-dialog .view-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
    :host ::ng-deep .p-dialog .view-item { background:#f8fafc; border:1px solid #e2e8f0; border-radius:.5rem; padding:.75rem; }
    :host ::ng-deep .p-dialog .view-label { display:block; font-size:.72rem; text-transform:uppercase; letter-spacing:.04em; color:#64748b; margin-bottom:.15rem; }
    :host ::ng-deep .p-dialog .view-value { font-size:.95rem; font-weight:600; color:#0f172a; word-break:break-word; }
  `,
  template: `
    <p-toast />

    <!-- Page Header -->
    <div class="page-hd">
      <div>
        <h1>User Management</h1>
        <p>Manage all users in the system</p>
      </div>
      <div class="header-actions">
        <p-button label="Create User" icon="pi pi-plus" (onClick)="openCreateDialog()" />
      </div>
    </div>

    <!-- Filters -->
    <div class="mb-4">
      <p-select
        [options]="roleOptions"
        [(ngModel)]="selectedRole"
        optionLabel="label"
        optionValue="value"
        placeholder="Filter by role"
        (onChange)="onRoleFilter()"
        styleClass="w-56"
      />
    </div>

    @if (loading()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    } @else {
      <p-table
        [value]="users()"
        [paginator]="true"
        [rows]="pageSize"
        [totalRecords]="total()"
        [first]="currentPage * pageSize"
        (onPage)="onPageChange($event)"
        [rowHover]="true"
        styleClass="p-datatable-sm"
        [showCurrentPageReport]="true"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
      >
        <ng-template #header>
          <tr>
            <th pSortableColumn="firstName">Name</th>
            <th>Email</th>
            <th>Roles</th>
            <th>Status</th>
            <th pSortableColumn="createdAt">Created Date</th>
            <th class="text-center">Actions</th>
          </tr>
        </ng-template>

        <ng-template #body let-user>
          <tr>
            <td class="font-medium text-gray-800">
              {{ user.firstName }} {{ user.lastName }}
            </td>
            <td>{{ user.email }}</td>
            <td>
              <div class="role-wrap">
                @for (role of user.roles; track role) {
                  <p-tag [value]="formatRole(role)" [severity]="getRoleSeverity(role)" />
                }
              </div>
            </td>
            <td>
              <p-tag
                [value]="user.active ? 'Active' : 'Inactive'"
                [severity]="user.active ? 'success' : 'danger'"
              />
            </td>
            <td>{{ user.createdAt | date:'mediumDate' }}</td>
            <td class="text-center">
              <div class="action-row">
                <p-button
                  icon="pi pi-eye"
                  [text]="true"
                  severity="info"
                  pTooltip="View User"
                  (onClick)="openViewDialog(user)"
                />
                <p-button
                  icon="pi pi-pencil"
                  [text]="true"
                  severity="secondary"
                  pTooltip="Edit User"
                  (onClick)="openEditDialog(user)"
                />
                @if (user.active) {
                  <p-button
                    icon="pi pi-ban"
                    [text]="true"
                    severity="danger"
                    pTooltip="Deactivate"
                    (onClick)="toggleActive(user)"
                  />
                } @else {
                  <p-button
                    icon="pi pi-check-circle"
                    [text]="true"
                    severity="success"
                    pTooltip="Activate"
                    (onClick)="toggleActive(user)"
                  />
                }
              </div>
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td colspan="6" class="text-center py-12">
              <div class="empty-wrap">
                <i class="pi pi-users"></i>
                <p class="text-lg font-medium">No users found</p>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    }

    <!-- View User Dialog -->
    <p-dialog
      [(visible)]="viewDialog"
      [modal]="true"
      [style]="{ width: '520px' }"
      header="User Details"
      [draggable]="false"
    >
      @if (selectedUser()) {
        <div class="view-grid">
          <div class="view-item">
            <span class="view-label">Name</span>
            <div class="view-value">{{ selectedUser()!.firstName }} {{ selectedUser()!.lastName }}</div>
          </div>
          <div class="view-item">
            <span class="view-label">Email</span>
            <div class="view-value">{{ selectedUser()!.email }}</div>
          </div>
          <div class="view-item">
            <span class="view-label">Phone</span>
            <div class="view-value">{{ selectedUser()!.phone || 'Not provided' }}</div>
          </div>
          <div class="view-item">
            <span class="view-label">Status</span>
            <div class="view-value">{{ selectedUser()!.active ? 'Active' : 'Inactive' }}</div>
          </div>
          <div class="view-item">
            <span class="view-label">Roles</span>
            <div class="view-value">
              @for (role of selectedUser()!.roles; track role) {
                <span>{{ formatRole(role) }}@if (!$last) {, }</span>
              }
            </div>
          </div>
          <div class="view-item">
            <span class="view-label">Created</span>
            <div class="view-value">{{ selectedUser()!.createdAt | date:'medium' }}</div>
          </div>
        </div>
        <div class="dialog-actions" style="margin-top:1rem;">
          <p-button label="Close" severity="secondary" [text]="true" (onClick)="viewDialog = false" />
        </div>
      }
    </p-dialog>

    <!-- Create User Dialog -->
    <p-dialog
      [(visible)]="createDialog"
      [modal]="true"
      [style]="{ width: '560px' }"
      header="Create User"
      [draggable]="false"
    >
      <form [formGroup]="createForm" (ngSubmit)="submitCreate()" class="dialog-form">
        <div class="form-grid-2">
          <div class="form-field"><label>First Name</label><input pInputText formControlName="firstName" placeholder="First name" /></div>
          <div class="form-field"><label>Last Name</label><input pInputText formControlName="lastName" placeholder="Last name" /></div>
        </div>
        <div class="form-grid-2">
          <div class="form-field"><label>Email</label><input pInputText formControlName="email" placeholder="Email address" /></div>
          <div class="form-field"><label>Phone</label><input pInputText formControlName="phone" placeholder="Phone number" /></div>
        </div>
        <div class="form-grid-2">
          <div class="form-field"><label>Password</label><input pInputText type="password" formControlName="password" placeholder="Temporary password" /></div>
          <div class="form-field"><label>Role</label>
            <p-select [options]="roleOptions" formControlName="role" optionLabel="label" optionValue="value" />
          </div>
        </div>
        <div class="dialog-actions">
          <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="createDialog = false" />
          <p-button label="Create User" icon="pi pi-plus" type="submit" [loading]="creatingUser()" [disabled]="createForm.invalid" />
        </div>
      </form>
    </p-dialog>

    <!-- Edit User Dialog -->
    <p-dialog
      [(visible)]="editDialog"
      [modal]="true"
      [style]="{ width: '460px' }"
      header="Edit User"
      [draggable]="false"
    >
      @if (selectedUser()) {
        <form [formGroup]="editForm" (ngSubmit)="submitEdit()" class="dialog-form">
          <div class="form-grid-2">
            <div class="form-field"><label>First Name</label><input pInputText formControlName="firstName" placeholder="First name" /></div>
            <div class="form-field"><label>Last Name</label><input pInputText formControlName="lastName" placeholder="Last name" /></div>
          </div>
          <div class="form-field"><label>Phone</label><input pInputText formControlName="phone" placeholder="Phone number" /></div>
          <div class="toggle-row">
            <p-toggleswitch formControlName="active" inputId="activeToggle" />
            <label for="activeToggle" style="font-size:.875rem;cursor:pointer;color:#374151;">Active Account</label>
          </div>
          <div class="dialog-actions">
            <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="editDialog = false" />
            <p-button label="Save Changes" icon="pi pi-save" type="submit" [loading]="savingUser()" />
          </div>
        </form>
      }
    </p-dialog>
  `,
})
export class UserManagementComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly messageService = inject(MessageService);
  private readonly fb = inject(FormBuilder);

  users = signal<User[]>([]);
  loading = signal(false);
  editDialog = false;
  createDialog = false;
  viewDialog = false;
  selectedUser = signal<User | null>(null);
  savingUser = signal(false);
  creatingUser = signal(false);
  total = signal(0);

  currentPage = 0;
  pageSize = 5;
  selectedRole = 'ALL';
  private allUsersCache: User[] = [];

  roleOptions: RoleOption[] = [
    { label: 'All Roles', value: 'ALL' },
    { label: 'Admin', value: 'ROLE_ADMIN' },
    { label: 'Recruiter', value: 'ROLE_RECRUITER' },
    { label: 'Candidate', value: 'ROLE_CANDIDATE' },
  ];

  editForm: FormGroup = this.fb.group({
    firstName: [''],
    lastName: [''],
    phone: [''],
    active: [true],
  });

  createForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: [''],
    role: ['ROLE_CANDIDATE', Validators.required],
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    forkJoin({
      admins: this.userService.getUsersByRole('ROLE_ADMIN', 0, 1000),
      recruiters: this.userService.getUsersByRole('ROLE_RECRUITER', 0, 1000),
      candidates: this.userService.getUsersByRole('ROLE_CANDIDATE', 0, 1000),
    }).subscribe({
      next: ({ admins, recruiters, candidates }) => {
        const combined = [
          ...(admins.data?.content ?? []),
          ...(recruiters.data?.content ?? []),
          ...(candidates.data?.content ?? []),
        ];

        const unique = Array.from(new Map(combined.map(user => [user.id, user])).values())
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        this.allUsersCache = unique;
        this.applyFilters();
        this.loading.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load users' });
        this.loading.set(false);
      },
    });
  }

  onRoleFilter(): void {
    this.currentPage = 0;
    this.applyFilters();
  }

  onPageChange(event: any): void {
    this.currentPage = event.page ?? 0;
  }

  openEditDialog(user: User): void {
    this.selectedUser.set(user);
    this.editForm.patchValue({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? '',
      active: user.active,
    });
    this.editDialog = true;
  }

  openViewDialog(user: User): void {
    this.selectedUser.set(user);
    this.viewDialog = true;
  }

  openCreateDialog(): void {
    this.createForm.reset({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phone: '',
      role: 'ROLE_CANDIDATE',
    });
    this.createDialog = true;
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.creatingUser.set(true);

    this.userService.createUser(this.createForm.value).subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User created successfully' });
          this.createDialog = false;
          this.loadUsers();
        }
        this.creatingUser.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create user' });
        this.creatingUser.set(false);
      },
    });
  }

  submitEdit(): void {
    const user = this.selectedUser();
    if (!user) return;
    this.savingUser.set(true);
    this.userService.updateUser(user.id, this.editForm.value).subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User updated successfully' });
          this.editDialog = false;
          this.loadUsers();
        }
        this.savingUser.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update user' });
        this.savingUser.set(false);
      },
    });
  }

  toggleActive(user: User): void {
    const obs = user.active
      ? this.userService.deactivateUser(user.id)
      : this.userService.activateUser(user.id);

    obs.subscribe({
      next: (res) => {
        if (res.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: `User ${user.active ? 'deactivated' : 'activated'} successfully`,
          });
          this.loadUsers();
        }
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update user status' });
      },
    });
  }

  formatRole(role: string): string {
    return role.replace('ROLE_', '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  private applyFilters(): void {
    const filtered = this.getFilteredUsers();
    this.total.set(filtered.length);
    this.users.set(filtered);
  }

  private getFilteredUsers(): User[] {
    if (!this.selectedRole || this.selectedRole === 'ALL') {
      return this.allUsersCache;
    }

    return this.allUsersCache.filter(user => user.roles?.includes(this.selectedRole));
  }

  getRoleSeverity(role: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary'> = {
      ROLE_ADMIN: 'danger',
      ROLE_RECRUITER: 'info',
      ROLE_CANDIDATE: 'success',
    };
    return map[role] ?? 'secondary';
  }
}
