import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Avatar } from 'primeng/avatar';
import { Menu } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { filter } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Avatar, Menu],
  template: `
    <div class="shell">

      <!-- ── Header ─────────────────────────────────────────────── -->
      <header class="topbar">
        <div class="topbar-left">
          <button class="hamburger" (click)="mobileOpen.set(!mobileOpen())" aria-label="Menu">
            <i class="pi pi-bars"></i>
          </button>
          <a routerLink="/dashboard" class="brand">
            <i class="pi pi-briefcase"></i>
            <span>TalentFlow</span>
          </a>
        </div>

        <div class="topbar-right">
          <button class="icon-btn" (click)="onNotificationsClick()" aria-label="Notifications">
            <i class="pi pi-bell"></i>
            @if (unreadCount() > 0) {
              <span class="notif-badge">{{ unreadCount() }}</span>
            }
          </button>

          <div class="user-chip" (click)="userMenu.toggle($event)">
            <p-avatar [label]="userInitials()" shape="circle" />
            <span class="user-name">{{ currentUser()?.firstName }}</span>
            <i class="pi pi-chevron-down chevron"></i>
          </div>
          <p-menu #userMenu [model]="userMenuItems()" [popup]="true" />
        </div>
      </header>

      <!-- ── Body ──────────────────────────────────────────────────── -->
      <div class="body">

        <!-- Mobile overlay -->
        @if (mobileOpen()) {
          <div class="overlay" (click)="mobileOpen.set(false)"></div>
        }

        <!-- ── Sidebar ───────────────────────────────────────────── -->
        <aside class="sidebar" [class.mobile-open]="mobileOpen()">

          <!-- brand repeat inside sidebar (mobile) -->
          <div class="sidebar-brand">
            <i class="pi pi-briefcase"></i>
            <span>TalentFlow</span>
          </div>

          <nav class="sidebar-nav">
            @for (item of navItems(); track item.routerLink) {
              <a
                [routerLink]="item.routerLink"
                routerLinkActive="active"
                class="nav-item"
                (click)="mobileOpen.set(false)"
              >
                <i [class]="item.icon"></i>
                <span>{{ item.label }}</span>
              </a>
            }
          </nav>

          <div class="sidebar-footer">
            <button class="logout-btn" (click)="onLogout()">
              <i class="pi pi-sign-out"></i>
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <!-- ── Main ──────────────────────────────────────────────── -->
        <main class="main-content">
          <router-outlet />
        </main>

      </div>
    </div>
  `,
  styles: `
    :host { display: block; height: 100vh; overflow: hidden; }

    /* ── Shell ─────────────────────────────────────────────────── */
    .shell {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
      background: #f0f7ff;
    }

    /* ── Topbar ─────────────────────────────────────────────────── */
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.25rem;
      height: 60px;
      background: #ffffff;
      border-bottom: 1px solid #dbeafe;
      box-shadow: 0 1px 4px rgba(37,99,235,.07);
      z-index: 200;
      flex-shrink: 0;
    }
    .topbar-left  { display: flex; align-items: center; gap: .75rem; }
    .topbar-right { display: flex; align-items: center; gap: .75rem; }

    .hamburger {
      display: none;
      background: none;
      border: none;
      cursor: pointer;
      width: 36px; height: 36px;
      border-radius: .375rem;
      color: #475569;
      font-size: 1.1rem;
      align-items: center;
      justify-content: center;
    }
    .hamburger:hover { background: #eff6ff; color: #2563eb; }

    .brand {
      display: flex;
      align-items: center;
      gap: .5rem;
      text-decoration: none;
      color: #1e3a8a;
      font-weight: 700;
      font-size: 1.1rem;
      letter-spacing: -.3px;
    }
    .brand i { color: #2563eb; font-size: 1.2rem; }

    .icon-btn {
      position: relative;
      background: none;
      border: none;
      cursor: pointer;
      width: 36px; height: 36px;
      border-radius: .375rem;
      color: #475569;
      font-size: 1.1rem;
      display: flex; align-items: center; justify-content: center;
    }
    .icon-btn:hover { background: #eff6ff; color: #2563eb; }

    .notif-badge {
      position: absolute;
      top: 3px; right: 3px;
      background: #dc2626;
      color: white;
      font-size: 10px;
      font-weight: 700;
      min-width: 16px; height: 16px;
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      padding: 0 3px;
    }

    .user-chip {
      display: flex;
      align-items: center;
      gap: .5rem;
      cursor: pointer;
      padding: .35rem .65rem;
      border-radius: 2rem;
      border: 1px solid #dbeafe;
      background: #eff6ff;
      transition: background .15s;
    }
    .user-chip:hover { background: #dbeafe; }
    .user-name { font-size: .85rem; font-weight: 600; color: #1e3a8a; }
    .chevron   { font-size: .7rem; color: #64748b; }

    /* ── Body ──────────────────────────────────────────────────── */
    .body {
      display: flex;
      flex: 1;
      overflow: hidden;
      position: relative;
    }

    /* ── Overlay (mobile) ─────────────────────────────────────── */
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.45);
      z-index: 149;
    }

    /* ── Sidebar ─────────────────────────────────────────────── */
    .sidebar {
      width: 240px;
      flex-shrink: 0;
      background: linear-gradient(175deg, #1e3a8a 0%, #1d4ed8 60%, #2563eb 100%);
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      overflow-x: hidden;
      z-index: 150;
      transition: transform .25s cubic-bezier(.4,0,.2,1);
    }

    .sidebar-brand {
      display: none;
      align-items: center;
      gap: .5rem;
      padding: 1.1rem 1rem .5rem;
      color: white;
      font-size: 1rem;
      font-weight: 700;
      border-bottom: 1px solid rgba(255,255,255,.15);
      margin-bottom: .5rem;
    }
    .sidebar-brand i { font-size: 1.1rem; }

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: .2rem;
      padding: 1rem .75rem;
      flex: 1;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: .75rem;
      padding: .7rem .875rem;
      border-radius: .5rem;
      text-decoration: none;
      color: rgba(255,255,255,.72);
      font-size: .875rem;
      font-weight: 500;
      transition: background .15s, color .15s;
    }
    .nav-item i { font-size: 1rem; width: 18px; text-align: center; }
    .nav-item:hover {
      background: rgba(255,255,255,.13);
      color: white;
    }
    .nav-item.active {
      background: rgba(255,255,255,.22);
      color: white;
      font-weight: 600;
      box-shadow: inset 3px 0 0 rgba(255,255,255,.7);
    }

    .sidebar-footer {
      padding: .75rem;
      border-top: 1px solid rgba(255,255,255,.15);
    }
    .logout-btn {
      display: flex;
      align-items: center;
      gap: .6rem;
      width: 100%;
      background: none;
      border: none;
      cursor: pointer;
      color: rgba(255,255,255,.65);
      font-size: .85rem;
      padding: .6rem .875rem;
      border-radius: .5rem;
      transition: background .15s, color .15s;
    }
    .logout-btn:hover { background: rgba(255,255,255,.1); color: white; }
    .logout-btn i { font-size: .95rem; }

    /* ── Main content ────────────────────────────────────────── */
    .main-content {
      flex: 1;
      overflow-y: auto;
      background: #f0f7ff;
      padding: 1.75rem 2rem;
    }

    /* ── Responsive ──────────────────────────────────────────── */
    @media (max-width: 900px) {
      .hamburger { display: flex; }
      .brand span { display: none; }
      .user-name  { display: none; }

      .sidebar {
        position: fixed;
        top: 0; left: 0; bottom: 0;
        transform: translateX(-100%);
      }
      .sidebar.mobile-open { transform: translateX(0); }
      .sidebar-brand { display: flex; }

      .main-content { padding: 1rem; }
    }
  `,
})
export class LayoutComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);

  mobileOpen = signal(false);
  unreadCount = signal(0);
  currentUser = this.authService.currentUser;
  private unreadCountLoading = false;

  userInitials = computed(() => {
    const u = this.currentUser();
    if (!u) return '?';
    return ((u.firstName?.charAt(0) ?? '') + (u.lastName?.charAt(0) ?? '')).toUpperCase();
  });

  navItems = computed(() => {
    if (this.authService.isAdmin()) {
      return [
        { label: 'Dashboard',    icon: 'pi pi-home',      routerLink: '/dashboard' },
        { label: 'Users',        icon: 'pi pi-users',     routerLink: '/admin/users' },
        { label: 'Jobs',         icon: 'pi pi-briefcase', routerLink: '/jobs' },
        { label: 'Applications', icon: 'pi pi-file',      routerLink: '/applications' },
      ];
    }
    if (this.authService.isRecruiter()) {
      return [
        { label: 'Dashboard',  icon: 'pi pi-home',       routerLink: '/dashboard' },
        { label: 'My Jobs',    icon: 'pi pi-briefcase',  routerLink: '/jobs' },
        { label: 'Applications', icon: 'pi pi-file',     routerLink: '/applications' },
        { label: 'Pipeline',   icon: 'pi pi-filter',     routerLink: '/pipeline' },
        { label: 'Interviews', icon: 'pi pi-calendar',   routerLink: '/interviews' },
        { label: 'Candidates', icon: 'pi pi-users',      routerLink: '/candidates' },
      ];
    }
    return [
      { label: 'Browse Jobs',      icon: 'pi pi-briefcase', routerLink: '/jobs' },
      { label: 'My Applications',  icon: 'pi pi-file',      routerLink: '/applications' },
      { label: 'Profile',          icon: 'pi pi-user',      routerLink: '/profile' },
    ];
  });

  userMenuItems = computed((): MenuItem[] => {
    const u = this.currentUser();
    return [
      { label: u ? `${u.firstName} ${u.lastName}` : 'User', disabled: true },
      { separator: true },
      { label: 'Profile', icon: 'pi pi-user', command: () => this.router.navigate(['/profile']) },
      { separator: true },
      { label: 'Logout',  icon: 'pi pi-sign-out', command: () => this.onLogout() },
    ];
  });

  ngOnInit(): void {
    this.loadUnreadCount();
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.loadUnreadCount());
  }

  onNotificationsClick(): void { this.router.navigate(['/notifications']); }
  onLogout(): void { this.authService.logout(); this.router.navigate(['/login']); }

  private loadUnreadCount(): void {
    if (!this.authService.isAuthenticated()) {
      this.unreadCount.set(0);
      return;
    }
    if (this.unreadCountLoading) return;

    this.unreadCountLoading = true;
    this.notificationService.getUnreadCount().subscribe({
      next: (res) => {
        if (res.success && res.data != null) {
          this.unreadCount.set(Number(res.data));
        }
        this.unreadCountLoading = false;
      },
      error: () => {
        this.unreadCount.set(0);
        this.unreadCountLoading = false;
      },
    });
  }
}
