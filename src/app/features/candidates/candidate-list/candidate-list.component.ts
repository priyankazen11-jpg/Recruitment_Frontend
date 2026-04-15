import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { Button } from 'primeng/button';
import { Chip } from 'primeng/chip';
import { InputText } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { CandidateService } from '../../../core/services/candidate.service';
import { CandidateProfile } from '../../../core/models/candidate.model';

@Component({
  selector: 'app-candidate-list',
  standalone: true,
  imports: [TableModule, PaginatorModule, Button, Chip, InputText, FormsModule, Toast],
  providers: [MessageService],
  styles: `
    .page-hd {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.25rem;
    }
    .page-hd h1 { margin: 0 0 .2rem; font-size: 1.5rem; font-weight: 700; color: #1e3a8a; }
    .page-hd p { margin: 0; color: #64748b; font-size: .875rem; }
    .search-bar {
      display: flex;
      align-items: center;
      gap: .75rem;
      flex-wrap: wrap;
      justify-content: flex-end;
    }
    .search-field {
      position: relative;
      min-width: 22rem;
      flex: 1 1 22rem;
      max-width: 24rem;
      height: 3.25rem;
    }
    .search-icon {
      position: absolute;
      left: .9rem;
      top: 50%;
      transform: translateY(-50%);
      color: #2563eb;
      pointer-events: none;
      z-index: 1;
    }
    .search-field input {
      width: 100%;
      height: 100%;
      padding-left: 2.9rem !important;
      padding-top: 0;
      padding-bottom: 0;
      line-height: 1.2;
      font-size: .98rem;
      border: 1px solid #bfdbfe;
      border-radius: .9rem;
      box-shadow: 0 0 0 0 transparent;
    }
    .search-field input:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, .15);
    }
    .table-wrap {
      background: white;
      border: 1px solid #dbeafe;
      border-radius: 1rem;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(37, 99, 235, .06);
    }
    .loading-wrap { display: flex; align-items: center; justify-content: center; height: 16rem; }
    .loading-wrap i { font-size: 2.25rem; color: #2563eb; }
    .empty-wrap { display: flex; flex-direction: column; align-items: center; gap: .5rem; color: #6b7280; }
    .chips-row { display: flex; flex-wrap: wrap; gap: .25rem; }
    .pager-wrap {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      padding: .9rem 1rem;
      border-top: 1px solid #e5e7eb;
      background: #f8fbff;
    }
    .pager-summary {
      color: #475569;
      font-size: .92rem;
      font-weight: 500;
    }

    @media (max-width: 720px) {
      .page-hd { align-items: stretch; }
      .search-bar { width: 100%; justify-content: stretch; }
      .search-field { min-width: 0; max-width: none; flex: 1 1 100%; }
      .search-field { height: 3rem; }
      .search-bar :is(p-button, .p-button) { width: 100%; }
      .pager-wrap { justify-content: center; }
    }
  `,
  template: `
    <p-toast />

    <div class="page-hd">
      <div>
        <h1>Candidates</h1>
        <p>{{ total() }} candidates found</p>
      </div>
      <div class="search-bar">
        <div class="search-field">
          <i class="pi pi-search search-icon"></i>
          <input
            pInputText
            type="text"
            placeholder="Search candidates..."
            [(ngModel)]="searchKeywordModel"
            (keyup.enter)="searchCandidates()"
          />
        </div>
        <p-button label="Search" icon="pi pi-search" (onClick)="searchCandidates()" [loading]="loading()" />
      </div>
    </div>

    @if (loading()) {
      <div class="loading-wrap"><i class="pi pi-spin pi-spinner"></i></div>
    } @else {
      <div class="table-wrap">
        <p-table
          [value]="candidates()"
          [rowHover]="true"
          styleClass="p-datatable-sm"
          responsiveLayout="scroll"
        >
          <ng-template #header>
            <tr>
              <th pSortableColumn="firstName">Name</th>
              <th>Email</th>
              <th>Skills</th>
              <th>Experience Years</th>
              <th>Current Company</th>
              <th class="text-center">Actions</th>
            </tr>
          </ng-template>

          <ng-template #body let-candidate>
            <tr>
              <td class="font-medium text-gray-800">
                {{ candidate.firstName }} {{ candidate.lastName }}
              </td>
              <td>{{ candidate.email }}</td>
              <td>
                <div class="chips-row">
                  @for (skill of getTopSkills(candidate.skills); track skill) {
                    <p-chip [label]="skill" styleClass="text-xs" />
                  }
                </div>
              </td>
              <td>
                @if (candidate.experienceYears != null) {
                  {{ candidate.experienceYears }} yrs
                } @else {
                  <span style="color:#9ca3af;">-</span>
                }
              </td>
              <td>
                @if (candidate.currentCompany) {
                  {{ candidate.currentCompany }}
                } @else {
                  <span style="color:#9ca3af;">-</span>
                }
              </td>
              <td class="text-center">
                <p-button
                  label="View Profile"
                  icon="pi pi-user"
                  severity="info"
                  [text]="true"
                  (onClick)="viewProfile(candidate)"
                />
              </td>
            </tr>
          </ng-template>

          <ng-template #emptymessage>
            <tr>
              <td colspan="6" class="text-center py-12">
                <div class="empty-wrap">
                  <i class="pi pi-users" style="font-size:2.25rem;"></i>
                  <p class="text-lg font-medium">No candidates found</p>
                  @if (searchKeyword()) {
                    <p class="text-sm">Try adjusting your search criteria</p>
                  }
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>

        @if (total() > 0) {
          <div class="pager-wrap">
            <div class="pager-summary">
              Showing {{ pageStart() }} to {{ pageEnd() }} of {{ total() }} candidates
            </div>
            <p-paginator
              [first]="first"
              [rows]="pageSize"
              [totalRecords]="total()"
              [showCurrentPageReport]="false"
              [showFirstLastIcon]="true"
              [showPageLinks]="true"
              (onPageChange)="onPageChange($event)"
            />
          </div>
        }
      </div>
    }
  `,
})
export class CandidateListComponent implements OnInit {
  private readonly candidateService = inject(CandidateService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);

  candidates = signal<CandidateProfile[]>([]);
  loading = signal(false);
  total = signal(0);
  searchKeyword = signal('');

  searchKeywordModel = '';
  currentPage = 0;
  pageSize = 10;
  first = 0;

  ngOnInit(): void {
    this.loadCandidates();
  }

  loadCandidates(): void {
    this.loading.set(true);
    this.candidateService.searchCandidates(this.searchKeyword(), this.currentPage, this.pageSize).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.candidates.set(res.data.content);
          this.total.set(res.data.totalElements);
        } else {
          this.candidates.set([]);
          this.total.set(0);
        }
        this.loading.set(false);
      },
      error: () => {
        this.candidates.set([]);
        this.total.set(0);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load candidates' });
        this.loading.set(false);
      },
    });
  }

  searchCandidates(): void {
    this.searchKeyword.set(this.searchKeywordModel.trim());
    this.currentPage = 0;
    this.first = 0;
    this.loadCandidates();
  }

  onPageChange(event: PaginatorState): void {
    this.first = event.first ?? 0;
    this.pageSize = event.rows ?? this.pageSize;
    this.currentPage = Math.floor(this.first / this.pageSize);
    this.loadCandidates();
  }

  pageStart(): number {
    if (this.total() === 0) return 0;
    return this.first + 1;
  }

  pageEnd(): number {
    return Math.min(this.first + this.pageSize, this.total());
  }

  viewProfile(candidate: CandidateProfile): void {
    this.router.navigate(['/candidates', candidate.userId]);
  }

  getTopSkills(skills: string | undefined): string[] {
    if (!skills) return [];
    return skills.split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
  }
}
