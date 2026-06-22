import re
import sys

file_path = "c:\\Users\\Daniel Lopez\\Documents\\BelMarket\\Core\\frontend\\src\\app\\shared\\components\\app-dashboard-shell\\app-dashboard-shell.component.ts"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update selector and class name
content = content.replace("selector: 'app-admin-layout'", "selector: 'app-dashboard-shell'")
content = content.replace("export class AdminLayoutComponent", "export class AppDashboardShellComponent")

# 2. Add Imports for core
if "import { Input" not in content:
    content = content.replace("@angular/core';\n", "\nimport { Input } from '@angular/core';\n")
if "NavigationConfig" not in content:
    content = content.replace("import { AdminFooterComponent }", "import { NavigationConfig } from '../../../shared/models/navigation.model';\nimport { AdminFooterComponent }")

# 3. Add Input fields to class
fields_to_add = '''
  @Input() brandTitle: string = 'BelMarket';
  @Input() brandSubtitle: string = 'Admin Central';
  @Input() navConfig!: NavigationConfig;
  @Input() appInitials: string = 'B';
  @Input() headerTitle: string = 'Panel de Control';
'''
content = content.replace("export class AppDashboardShellComponent implements OnInit, OnDestroy {", "export class AppDashboardShellComponent implements OnInit, OnDestroy {\\n" + fields_to_add)

# 4. Replace hardcoded Brand text in Desktop Sidebar
content = content.replace("{{ (settings()?.storeName || 'B').charAt(0).toUpperCase() }}", "{{ appInitials }}")
content = content.replace("{{ settings()?.storeName || 'BelMarket' }}", "{{ brandTitle }}")
content = content.replace("Admin Central</span>", "{{ brandSubtitle }}</span>") # Be careful as it replaces both mobile and desktop
content = content.replace("Panel de Control</h1>", "{{ headerTitle }}</h1>")

# 5. Replace the <nav #sidebarNav> content
nav_desktop_pattern = re.compile(r'(<nav #sidebarNav[^>]*>).*?(</nav>)', re.DOTALL)

nav_replacement = '''\\1
           <ng-container *ngFor="let group of navConfig?.groups; let i = index">
              <div *ngIf="!group.visible || group.visible()">
                 <p class="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--section-title)] px-4 mb-3 section-title flex items-center gap-2" [ngStyle]="{'color': group.titleColor || ''}">
                    {{ group.title }}
                    <span *ngIf="group.badge" class="px-1.5 py-0.5 rounded-full text-[8px] font-black tracking-widest leading-none whitespace-nowrap"
                          [ngClass]="group.badge.style === 'dev' ? 'bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30' : 'bg-primary-100 text-primary-700'">
                       {{ group.badge.text }}
                    </span>
                 </p>
                 <div class="space-y-1">
                    <ng-container *ngFor="let item of group.items">
                       <a *ngIf="!item.visible || item.visible()" 
                          [routerLink]="item.route" 
                          [routerLinkActive]="item.route ? 'active' : ''"
                          (click)="item.action ? item.action() : null"
                          class="nav-link" 
                          [title]="item.label"
                          [ngStyle]="{'color': item.color || ''}">
                          <div class="relative flex items-center justify-center">
                            <span class="material-icons-outlined icon" [ngStyle]="{'color': item.color || ''}">{{ item.icon }}</span>
                            <!-- Special badge ping (like notifications) -->
                            <span *ngIf="item.badge && item.badge.style === 'new'" class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"></span>
                          </div>
                          <span [ngStyle]="{'color': 'inherit'}">{{ item.label }}</span>
                       </a>
                    </ng-container>
                 </div>
              </div>
              <div *ngIf="i < (navConfig?.groups.length || 0) - 1 && (!group.visible || group.visible())" class="mx-6 h-px bg-[var(--separator)] separator"></div>
           </ng-container>
        \\2'''

content = nav_desktop_pattern.sub(nav_replacement, content)

# 6. Replace Mobile Nav Menu
nav_mobile_pattern = re.compile(r'(<nav class="flex-1 px-4 pt-6 overflow-y-auto space-y-6 pb-4">).*?(</nav>)', re.DOTALL)

nav_mobile_replacement = '''\\1
           <ng-container *ngFor="let group of navConfig?.groups; let i = index">
              <div *ngIf="!group.visible || group.visible()">
                 <p class="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--section-title)] px-4 mb-3 flex items-center gap-2" [ngStyle]="{'color': group.titleColor || ''}">
                    {{ group.title }}
                    <span *ngIf="group.badge" class="px-1.5 py-0.5 rounded-full text-[8px] font-black tracking-widest leading-none"
                          [ngClass]="group.badge.style === 'dev' ? 'bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30' : 'bg-primary-100 text-primary-700'">
                       {{ group.badge.text }}
                    </span>
                 </p>
                 <div class="space-y-1">
                    <ng-container *ngFor="let item of group.items">
                       <a *ngIf="!item.visible || item.visible()" 
                          [routerLink]="item.route" 
                          [routerLinkActive]="item.route ? 'active' : ''"
                          (click)="isMobileMenuOpen.set(false); item.action ? item.action() : null"
                          class="nav-link" 
                          [ngStyle]="{'color': item.color || ''}">
                          <div class="relative flex items-center justify-center">
                            <span class="material-icons-outlined icon" [ngStyle]="{'color': item.color || ''}">{{ item.icon }}</span>
                            <span *ngIf="item.badge && item.badge.style === 'new'" class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"></span>
                          </div>
                          {{ item.label }}
                       </a>
                    </ng-container>
                 </div>
              </div>
              <div *ngIf="i < (navConfig?.groups.length || 0) - 1 && (!group.visible || group.visible())" class="mx-6 h-px bg-[var(--separator)]"></div>
           </ng-container>
        \\2'''

content = nav_mobile_pattern.sub(nav_mobile_replacement, content)

# 7. Add ng content router-outlet replacement
content = content.replace("<!-- ═══ MAIN AREA ═══ -->", "<!-- ═══ MAIN AREA ═══ -->")
main_area_pattern = re.compile(r'(<!-- ═══ MAIN AREA ═══ -->.*?<header.*?</header>)(.*?)', re.DOTALL)

# Wait we want to replace <div class="flex-1 overflow-x-hidden relative" #scrollContainer (scroll)="onAdminScroll(scrollContainer)">
# Actually outer-outlet doesn't exist explicitly in admin-layout maybe? Let's check:
router_pattern = re.compile(r'<div class="flex-1 overflow-x-hidden relative" #scrollContainer \(scroll\)="onAdminScroll\(scrollContainer\)">.*?<router-outlet></router-outlet>.*?</div>', re.DOTALL)

if router_pattern.search(content):
    content = router_pattern.sub('<div class="flex-1 overflow-x-hidden relative" #scrollContainer (scroll)="onAdminScroll(scrollContainer)">\\n          <ng-content></ng-content>\\n        </div>', content)
else:
    # If it is slightly different:
    content = content.replace("<router-outlet></router-outlet>", "<ng-content></ng-content>")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Refactored AppDashboardShellComponent!")
