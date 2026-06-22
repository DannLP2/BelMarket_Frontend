import { Component, OnInit, OnDestroy, inject, signal, computed, effect, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { User } from '../../../../models/user.model';
import { UserProfile } from '../../../../models/user-profile.model';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn } from '../../../../shared/models/table.model';
import { UserAdminModalComponent } from '../../components/user-admin-modal/user-admin-modal.component';
import { OmniboxNavigationService } from '../../../../core/services/omnibox-navigation.service';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, delay, forkJoin } from 'rxjs';
import { TableBulkAction } from '../../../../shared/models/table.model';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppTableComponent, UserAdminModalComponent, AppCurrencyPipe],
  template: `
    <div class="space-y-6 animate-fade-in pb-0">
      
      <!-- Header -->
      <div class="flex flex-col sm:flex-row justify-between items-center sm:items-center gap-4">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Gestión de Usuarios</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Control de acceso y roles del sistema</p>
        </div>
      </div>

      <!-- Quick Metrics -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700 transition-all shadow-primary-500/5 hover:border-primary-400/50 flex flex-col items-center text-center gap-3">
          <div class="w-14 h-14 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <span class="material-icons-outlined text-primary-500 text-2xl">group</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Total Usuarios</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ totalUsers() }}</h3>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700 transition-all shadow-primary-500/5 hover:border-primary-400/50 flex flex-col items-center text-center gap-3">
          <div class="w-14 h-14 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <span class="material-icons-outlined text-primary-500 text-2xl">admin_panel_settings</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5 truncate max-w-[100px] sm:max-w-none">Administradores</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ totalAdmins() }}</h3>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700 transition-all shadow-primary-500/5 hover:border-primary-400/50 flex flex-col items-center text-center gap-3">
          <div class="w-14 h-14 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <span class="material-icons-outlined text-emerald-500 text-2xl">person</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Clientes</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ totalClients() }}</h3>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700 transition-all shadow-primary-500/5 hover:border-primary-400/50 flex flex-col items-center text-center gap-3">
          <div class="w-14 h-14 rounded-xl bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center flex-shrink-0 relative group-hover:scale-110 transition-transform">
            <span class="material-icons-outlined text-rose-500 text-2xl">wifi</span>
            <div *ngIf="totalOnline() > 0" class="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full animate-ping"></div>
            <div *ngIf="totalOnline() > 0" class="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full"></div>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">En Línea (1m)</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ totalOnline() }}</h3>
          </div>
        </div>
      </div>

      <!-- Filters Bar -->
      <div class="bg-white dark:bg-gray-800 p-4 rounded-[2rem] shadow-sm border border-slate-200 dark:border-gray-700">
        <div class="flex flex-col lg:flex-row items-center gap-4">
          
          <div class="flex flex-wrap items-center gap-3 w-full">
            <!-- Role Filter -->
            <div class="relative w-full sm:w-48">
              <select [ngModel]="selectedRole()" (ngModelChange)="selectedRole.set($event)"
                      class="w-full pl-4 pr-10 py-3 bg-white/50 dark:bg-gray-900 border border-transparent rounded-2xl text-[10px] font-black uppercase tracking-widest appearance-none outline-none focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all dark:text-white cursor-pointer">
                <option value="">Todos los Roles</option>
                <option value="ADMIN">Administradores</option>
                <option value="CLIENT">Clientes</option>
              </select>
              <span class="absolute right-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 pointer-events-none">expand_more</span>
            </div>

            <!-- Status Filter -->
            <div class="relative w-full sm:w-48">
              <select [ngModel]="selectedStatus()" (ngModelChange)="selectedStatus.set($event)"
                      class="w-full pl-4 pr-10 py-3 bg-white/50 dark:bg-gray-900 border border-transparent rounded-2xl text-[10px] font-black uppercase tracking-widest appearance-none outline-none focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all dark:text-white cursor-pointer">
                <option value="">Cualquier Estado</option>
                <option value="online">En línea</option>
                <option value="offline">Desconectado</option>
              </select>
              <span class="absolute right-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 pointer-events-none">expand_more</span>
            </div>

            <!-- Clear Button -->
            <app-button
                    *ngIf="selectedRole() || selectedStatus()"
                    (click)="resetFilters()"
                    label="Limpiar Filtros"
                    icon="filter_alt_off"
                    variant="danger-outline"
                    size="sm"
                    class="rounded-2xl"
                    title="Limpiar filtros">
            </app-button>
          </div>
        </div>
      </div>

      <!-- Users Table -->
      <app-table
          [columns]="userColumns"
          [data]="filteredUsers()"
          [loading]="loading()"
          title="GESTIÓN DE USUARIOS"
          icon="group"
          [showSearch]="true"
          [selectable]="true"
          [bulkActions]="bulkActions"
          (selectionChange)="selectedItems.set($event)"
          [highlightedId]="authService.currentUser()?.id">
      </app-table>

    </div>

    <!-- specialized Admin User Modal -->
    <app-user-admin-modal
      [show]="showEditModal()"
      [user]="selectedUser()"
      [isOnline]="isUserOnline()"
      [loading]="saving()"
      (close)="closeEditModal()"
      (save)="onSaveUser($event)"
      (viewProfile)="onViewFullProfile($event)">
    </app-user-admin-modal>

    <!-- User Full Profile Modal Overlay -->
    <div *ngIf="showProfileModal()" class="fixed inset-0 z-[1100] flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/70 backdrop-blur-md" (click)="closeProfileModal()"></div>
      <div class="relative bg-gray-50 dark:bg-gray-900 rounded-[2.5rem] shadow-2xl w-full max-w-4xl z-10 animate-fade-in border border-white/20 dark:border-gray-800 overflow-hidden flex flex-col max-h-[90vh]">
        
        <div *ngIf="loadingProfile()" class="p-20 flex flex-col items-center justify-center space-y-4 bg-white dark:bg-gray-800 flex-1">
          <div class="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
          <p class="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Cargando perfil...</p>
        </div>

        <ng-container *ngIf="!loadingProfile() && selectedUserProfile() as profile">
          <!-- Header / Bio -->
          <div class="relative p-8 pb-32 bg-gradient-to-br from-primary-600 via-primary-700 to-purple-800 flex-shrink-0">
            <button (click)="closeProfileModal()" class="absolute top-6 right-6 w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all flex items-center justify-center">
              <span class="material-icons-outlined">close</span>
            </button>
            
            <div class="flex flex-col md:flex-row items-center gap-6">
              <div class="w-32 h-32 rounded-3xl bg-white/20 backdrop-blur-xl border-4 border-white/30 flex items-center justify-center text-4xl font-black text-white shadow-2xl overflow-hidden">
                 <img *ngIf="profile.user.profilePictureUrl" [src]="profile.user.profilePictureUrl" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                 <span *ngIf="!profile.user.profilePictureUrl">{{ profile.user.name.charAt(0).toUpperCase() }}</span>
              </div>
              <div class="text-center md:text-left">
                <div class="flex items-center justify-center md:justify-start gap-3">
                  <h2 class="text-3xl font-black text-white tracking-tight">{{ profile.user.name }}</h2>
                  <span *ngFor="let role of profile.user.roles" class="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-primary-100 border border-white/20">
                    {{ role }}
                  </span>
                </div>
                <p class="text-primary-100/80 font-bold mt-1">{{ profile.user.email }}</p>
                <div class="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4 text-primary-100/60 text-xs font-bold">
                  <div class="flex items-center gap-1.5"><span class="material-icons-outlined text-sm">phone</span> {{ profile.user.phone || 'N/A' }}</div>
                  <div class="flex items-center gap-1.5"><span class="material-icons-outlined text-sm">calendar_today</span> Cliente desde {{ profile.user.createdAt | date:'mediumDate' }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Stats Overlay Cards -->
          <div class="px-8 -mt-24 relative z-10 flex-shrink-0">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div class="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl border border-slate-200 dark:border-gray-700">
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Total Pedidos</p>
                <h4 class="text-2xl font-black text-gray-900 dark:text-white">{{ profile.stats.totalOrders }}</h4>
                <div class="mt-2 w-full h-1 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div class="h-full bg-primary-500" [style.width.%]="100"></div>
                </div>
              </div>
              <div class="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl border border-slate-200 dark:border-gray-700">
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Inversión Total</p>
                <h4 class="text-2xl font-black text-primary-600 dark:text-primary-400">{{ profile.stats.totalSpent | appCurrency }}</h4>
                <p class="text-[8px] font-bold text-gray-400 uppercase tracking-tighter mt-1">Valor acumulado</p>
              </div>
              <div class="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl border border-slate-200 dark:border-gray-700">
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Ticket Promedio</p>
                <h4 class="text-2xl font-black text-emerald-600 dark:text-emerald-400">{{ profile.stats.averageOrderValue | appCurrency }}</h4>
                <p class="text-[8px] font-bold text-gray-400 uppercase tracking-tighter mt-1">Por cada compra</p>
              </div>
              <div class="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl border border-slate-200 dark:border-gray-700">
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Última Compra</p>
                <h4 class="text-sm font-black text-gray-900 dark:text-white mt-2">{{ profile.stats.lastOrderDate ? (profile.stats.lastOrderDate | date:'mediumDate') : 'Sin pedidos' }}</h4>
                <p class="text-[8px] font-bold text-gray-400 uppercase tracking-tighter mt-1">{{ profile.stats.lastOrderDate ? (profile.stats.lastOrderDate | date:'shortTime') : '--:--' }}</p>
              </div>
            </div>
          </div>

          <!-- Recent Orders Section -->
          <div class="p-8 flex-1 overflow-y-auto">
            <div class="flex items-center justify-between mb-6">
              <h5 class="text-sm font-black uppercase tracking-[0.2em] text-gray-400">Historial de Pedidos Recientes</h5>
              <span class="text-[10px] font-bold text-primary-500 uppercase tracking-widest">Mostrando últimos 10</span>
            </div>

            <div *ngIf="profile.recentReservations.length === 0" class="py-12 flex flex-col items-center justify-center text-center opacity-40">
              <span class="material-icons-outlined text-4xl mb-2">shopping_bag</span>
              <p class="text-xs font-black uppercase tracking-widest">Este cliente no tiene pedidos aún</p>
            </div>

            <div *ngIf="profile.recentReservations.length > 0" class="space-y-3">
              <div *ngFor="let res of profile.recentReservations" 
                   class="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-gray-700 group/item hover:border-primary-500 transition-all cursor-pointer shadow-sm">
                <div class="flex items-center gap-4">
                  <div class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-gray-400">
                    #{{ res.id }}
                  </div>
                  <div>
                    <p class="text-sm font-black text-gray-900 dark:text-white">{{ res.total | appCurrency }}</p>
                    <p class="text-[10px] font-bold text-gray-400 italic">Encargado el {{ res.createdAt | date:'medium' }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-4">
                  <span [class]="'px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ' + getStatusClass(res.status!)">
                    {{ res.status }}
                  </span>
                  <span class="material-icons-outlined text-gray-300 group-hover/item:text-primary-500 transition-colors">chevron_right</span>
                </div>
              </div>
            </div>
          </div>
        </ng-container>
      </div>
    </div>
  `
})
export class AdminUsersComponent implements OnInit {
  @ViewChild('table') table!: AppTableComponent;
  private userService = inject(UserService);
  public authService = inject(AuthService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private route = inject(ActivatedRoute);
  private omniboxNav = inject(OmniboxNavigationService);
  
  users = signal<User[]>([]);

  userColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Usuario (Email)',
      type: 'text',
      avatar: {
        background: (u: User) => 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        color: '#ffffff',
        label: (u: User) => u.name.charAt(0).toUpperCase(),
        online: (u: User) => this.isOnline(u),
        image: (u: User) => u.profilePictureUrl
      },
      transform: (u: User) => u.name,
      subValue: (u: User) => u.email,
      badge: (u: User) => {
        if (!u.enabled) return { label: 'Bloqueado', variant: 'danger' };
        return null;
      }
    },
    {
      key: 'lastActiveAt',
      label: 'Actividad',
      type: 'text',
      align: 'center',
      transform: (u: User) => this.formatLastActive(u),
      cssClass: (u: User) => {
        const base = 'text-[10px] font-black uppercase tracking-wider ';
        return base + (this.isOnline(u) ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400 dark:text-gray-500');
      },
      indicator: (u: User) => ({
        color: this.isOnline(u) ? 'emerald' : 'gray',
        pulse: this.isOnline(u)
      })
    },
    {
      key: 'phone',
      label: 'Contacto',
      type: 'text',
      transform: (u: User) => u.phone || 'Sin teléfono',
      icon: 'phone',
      cssClass: (u: User) => u.phone ? 'font-bold' : 'text-gray-400 italic'
    },
    {
      key: 'roles',
      label: 'Roles',
      type: 'multi-badge',
      align: 'center',
      multiBadge: (u: User) => u.roles.map(role => ({
        label: role,
        variant: role === 'ADMIN' ? 'primary' : (role === 'DELIVERER' ? 'warning' : 'default')
      }))
    },
    {
      key: 'actions',
      label: 'Acciones',
      type: 'actions',
      align: 'center',
      config: {
        actions: [
          { type: 'view', onClick: (u: User) => this.onViewFullProfile(u), title: 'Ver perfil completo' },
          { 
            type: 'edit', 
            onClick: (u: User) => this.openEditModal(u), 
            title: 'Editar usuario',
            visible: (u: User) => this.canManageUser(u)
          },
          {
            type: 'status',
            onClick: (u: User) => this.toggleStatus(u),
            visible: (u: User) => !this.isCurrentUser(u.id, u.email) && this.canManageUser(u),
            dynamic: {
              getValue: (u: User) => u.enabled,
              trueState: { label: 'Bloquear', icon: 'lock', variant: 'danger-outline' },
              falseState: { label: 'Habilitar', icon: 'lock_open', variant: 'success' }
            }
          },
          {
            type: 'status',
            onClick: (u: User) => this.authService.impersonate(u as any),
            visible: (u: User) => !this.isCurrentUser(u.id, u.email) && !u.roles.includes('ADMIN'),
            title: 'Ingresar como este usuario',
            dynamic: {
              getValue: (u: User) => true,
              trueState: { label: 'Entrar', icon: 'login', variant: 'primary-outline' },
              falseState: { label: 'Entrar', icon: 'login', variant: 'primary-outline' }
            }
          },
          {
            type: 'delete',
            onClick: (u: User) => this.deleteUser(u),
            visible: (u: User) => !this.isCurrentUser(u.id, u.email) && this.canManageUser(u),
            title: 'Eliminar usuario'
          }
        ]
      }
    }
  ];

  bulkActions: TableBulkAction[] = [
    {
      label: 'Habilitar',
      icon: 'lock_open',
      variant: 'success',
      onClick: (items) => this.bulkToggleStatus(items, false),
      visible: (items) => items.some(u => !u.enabled)
    },
    {
      label: 'Bloquear',
      icon: 'lock',
      variant: 'danger',
      onClick: (items) => this.bulkToggleStatus(items, true),
      visible: (items) => items.some(u => u.enabled && !this.isCurrentUser(u.id, u.email))
    },
    {
      label: 'Eliminar',
      icon: 'delete',
      variant: 'danger',
      onClick: (items) => this.bulkDelete(items),
      visible: (items) => items.some(u => !this.isCurrentUser(u.id, u.email))
    }
  ];
  loading = signal(true);
  saving = signal(false);
  selectedItems = signal<User[]>([]);
  
  showEditModal = signal(false);
  showProfileModal = signal(false);
  loadingProfile = signal(false);
  selectedUserProfile = signal<UserProfile | null>(null);
  selectedUser = signal<User | null>(null);

  // Filters
  searchQuery = signal('');
  selectedRole = signal('');
  selectedStatus = signal('');

  private scrollLockEffect = effect(() => {
    if (this.showEditModal() || this.confirmService.isOpen() || this.showProfileModal()) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
  });

  filteredUsers = computed(() => {
    let list = this.users();
    const query = this.searchQuery().toLowerCase().trim();
    const role = this.selectedRole();
    const status = this.selectedStatus();

    if (query) {
      list = list.filter(u => 
        u.name.toLowerCase().includes(query) || 
        u.email.toLowerCase().includes(query)
      );
    }

    if (role) {
      list = list.filter(u => u.roles.includes(role as any));
    }

    if (status) {
      list = list.filter(u => {
        const online = this.isOnline(u);
        return status === 'online' ? online : !online;
      });
    }

    return list;
  });

  totalUsers = computed(() => this.users().length);
  totalAdmins = computed(() => this.users().filter(u => u.roles.includes('ADMIN')).length);
  totalClients = computed(() => this.users().filter(u => u.roles.includes('CLIENT')).length);
  totalOnline = computed(() => this.users().filter(u => this.isOnline(u)).length);

  isUserOnline = computed(() => {
    const user = this.selectedUser();
    return user ? this.isOnline(user) : false;
  });

  resetFilters() {
    this.searchQuery.set('');
    this.selectedRole.set('');
    this.selectedStatus.set('');
  }

  isCurrentUser(userId: number | undefined, email?: string): boolean {
    const current = this.authService.currentUser();
    if (!current) return false;
    if (userId && current.id && userId === current.id) return true;
    if (email && current.email && email === current.email) return true;
    return !!(userId === current.id || (email && email === current.email));
  }

  /**
   * Defines if the current logged-in user has enough hierarchy to manage the target user.
   * SUPER_ADMIN can manage everyone.
   * ADMIN can only manage CLIENT and DELIVERER.
   */
  canManageUser(target: User): boolean {
    if (this.authService.isSuperAdmin()) return true;
    
    // Regular admin cannot manage other admins or super admins
    const hasAdminRole = target.roles.includes('ADMIN') || target.roles.includes('SUPER_ADMIN');
    return !hasAdminRole;
  }

  isOnline(user: User): boolean {
    if (this.isCurrentUser(user.id, user.email)) return true;
    if (!user.lastActiveAt) return false;
    const lastActive = new Date(user.lastActiveAt);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - lastActive.getTime()) / 60000);
    return diffMinutes < 1;
  }

  formatLastActive(user: User): string {
    if (this.isCurrentUser(user.id, user.email)) return 'Ahora';
    if (!user.lastActiveAt) return 'Nunca';
    const lastActive = new Date(user.lastActiveAt);
    const now = new Date();
    const diffSeconds = Math.floor((now.getTime() - lastActive.getTime()) / 1000);
    if (diffSeconds < 60) return 'Ahora';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `hace ${diffMinutes}m`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `hace ${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `hace ${diffDays}d`;
  }

  private refreshInterval: any;

  constructor() {
    // Handle same-route re-selections (user already on this page)
    toObservable(this.omniboxNav.selection).pipe(
      filter(sel => sel?.entityType === 'user'),
      takeUntilDestroyed()
    ).subscribe(sel => {
      const user = this.users().find(u => u.id === sel!.id);
      if (user) {
        this.openEditModal(user);
      } else {
        this.userService.getAllUsers().subscribe(users => {
          const found = users.find(u => u.id === sel!.id);
          if (found) this.openEditModal(found);
        });
      }
    });
  }

  ngOnInit() {
    this.loadUsers();
    this.refreshInterval = setInterval(() => this.loadUsers(), 30000);

    // Handle selection from navigation (user came from another page via Omnibox)
    const sel = this.omniboxNav.selection();
    if (sel?.entityType === 'user') {
      this.omniboxNav.clearSelection();
      this.userService.getAllUsers().subscribe(users => {
        const found = users.find(u => u.id === sel.id);
        if (found) this.openEditModal(found);
      });
    }
  }

  ngOnDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  loadUsers() {
    this.loading.set(true);
    this.userService.getAllUsers().subscribe({
      next: (res) => {
        const sortedUsers = [...res].sort((a, b) => {
          if (this.isCurrentUser(a.id, a.email)) return -1;
          if (this.isCurrentUser(b.id, b.email)) return 1;
          return 0;
        });
        this.users.set(sortedUsers);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openEditModal(user: User) {
    this.selectedUser.set(user);
    this.showEditModal.set(true);
  }

  closeEditModal() {
    this.showEditModal.set(false);
    this.selectedUser.set(null);
  }

  onSaveUser(event: { data: any, file: File | null }) {
    const user = this.selectedUser();
    if (!user) return;

    this.saving.set(true);
    this.userService.updateUser(user.id, event.data).subscribe({
      next: (updatedUser) => {
        // Synchronize with AuthService if the updated user is the current session user
        if (this.isCurrentUser(user.id)) {
          this.authService.updateUserState(updatedUser as any);
        }

        if (event.file) {
          // Also upload the new profile picture
          this.userService.uploadProfilePicture(user.id, event.file).subscribe({
            next: (userWithPhoto) => {
              if (this.isCurrentUser(user.id)) {
                this.authService.updateUserState(userWithPhoto as any);
              }
              this.loadUsers();
              this.closeEditModal();
              this.saving.set(false);
              this.toastService.success(`Usuario "${user.name}" y foto actualizados correctamente`);
            },
            error: () => {
              // Data was saved but photo failed – still reload
              this.loadUsers();
              this.closeEditModal();
              this.saving.set(false);
              this.toastService.error('Datos guardados pero hubo un error al subir la foto');
            }
          });
        } else {
          this.loadUsers();
          this.closeEditModal();
          this.saving.set(false);
          this.toastService.success(`Usuario "${user.name}" actualizado correctamente`);
        }
      },
      error: () => this.saving.set(false)
    });
  }

  async deleteUser(user: User) {
    const confirmed = await this.confirmService.confirm({
      title: '¿Eliminar Usuario?',
      message: `¿Estás seguro de que deseas eliminar permanentemente a "${user.name}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      isDanger: true
    });

    if (confirmed) {
      this.userService.deleteUser(user.id).subscribe(() => {
        this.loadUsers();
        this.toastService.success(`Usuario "${user.name}" eliminado correctamente`);
      });
    }
  }

  async toggleStatus(user: User) {
    const isBlocking = user.enabled;
    const title = isBlocking ? '¿Bloquear Usuario?' : '¿Desbloquear Usuario?';
    const message = isBlocking 
      ? `¿Estás seguro de que deseas bloquear a "${user.name}"? El usuario no podrá iniciar sesión ni realizar compras en el sistema.`
      : `¿Estás seguro de que deseas desbloquear a "${user.name}"? El usuario recuperará su acceso completo al sistema.`;
    
    const confirmed = await this.confirmService.confirm({
      title,
      message,
      confirmText: isBlocking ? 'Bloquear' : 'Desbloquear',
      isDanger: isBlocking
    });

    if (confirmed) {
      this.userService.toggleUserStatus(user.id).subscribe({
        next: (updatedUser) => {
          this.loadUsers();
          const action = updatedUser.enabled ? 'habilitado' : 'bloqueado';
          this.toastService.success(`Usuario "${user.name}" ${action} correctamente`);
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Error al cambiar estado del usuario');
        }
      });
    }
  }

  onViewFullProfile(user: User) {
    this.selectedUserProfile.set(null);
    this.loadingProfile.set(true);
    this.showProfileModal.set(true);

    this.userService.getUserProfile(user.id).subscribe({
      next: (profile) => {
        this.selectedUserProfile.set(profile);
        this.loadingProfile.set(false);
      },
      error: () => {
        this.loadingProfile.set(false);
        this.showProfileModal.set(false);
        this.toastService.error('No se pudo cargar la información del perfil');
      }
    });
  }

  closeProfileModal() {
    this.showProfileModal.set(false);
    this.selectedUserProfile.set(null);
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'PENDING': return 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800';
      case 'CONFIRMED': return 'bg-primary-50 text-primary-600 border-primary-100 dark:bg-primary-900/20 dark:text-primary-400 dark:border-primary-800';
      case 'PREPARING': return 'bg-primary-50 text-primary-600 border-primary-100 dark:bg-primary-900/20 dark:text-primary-400 dark:border-primary-800';
      case 'SHIPPED': return 'bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800';
      case 'COMPLETED': return 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800';
      case 'CANCELLED': return 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800';
      default: return 'bg-gray-50 text-gray-600 border-slate-200 dark:bg-gray-800/20 dark:text-gray-400 dark:border-gray-700';
    }
  }

  async bulkToggleStatus(users: User[], shouldBlock: boolean) {
    const targetUsers = users.filter(u => u.enabled === shouldBlock && !this.isCurrentUser(u.id, u.email));
    if (targetUsers.length === 0) return;

    const title = shouldBlock ? '¿Bloquear Selección?' : '¿Habilitar Selección?';
    const message = `¿Estás seguro de que deseas ${shouldBlock ? 'bloquear' : 'habilitar'} a los ${targetUsers.length} usuarios seleccionados?`;
    
    const confirmed = await this.confirmService.confirm({
      title,
      message,
      confirmText: shouldBlock ? 'Bloquear' : 'Habilitar',
      isDanger: shouldBlock
    });

    if (confirmed) {
      this.loading.set(true);
      const obs = targetUsers.map(u => this.userService.toggleUserStatus(u.id));
      forkJoin(obs).subscribe({
        next: () => {
          this.toastService.success(`${targetUsers.length} usuarios ${shouldBlock ? 'bloqueados' : 'habilitados'} correctamente`);
          this.loadUsers();
          this.table.clearSelection();
        },
        error: () => {
          this.toastService.error('Error al actualizar algunos usuarios');
          this.loadUsers();
          this.loading.set(false);
        }
      });
    }
  }

  async bulkDelete(users: User[]) {
    const targetUsers = users.filter(u => !this.isCurrentUser(u.id, u.email));
    if (targetUsers.length === 0) return;

    const confirmed = await this.confirmService.confirm({
      title: '¿Eliminar Selección?',
      message: `¿Estás seguro de que deseas eliminar permanentemente a los ${targetUsers.length} usuarios seleccionados? Esta acción es irreversible.`,
      confirmText: 'Eliminar Lote',
      isDanger: true
    });

    if (confirmed) {
      this.loading.set(true);
      const obs = targetUsers.map(u => this.userService.deleteUser(u.id));
      forkJoin(obs).subscribe({
        next: () => {
          this.toastService.success(`${targetUsers.length} usuarios eliminados correctamente`);
          this.loadUsers();
          this.table.clearSelection();
        },
        error: () => {
          this.toastService.error('Error al eliminar algunos usuarios');
          this.loadUsers();
          this.loading.set(false);
        }
      });
    }
  }
}
