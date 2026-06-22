import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { MecatronicDashboardComponent } from './components/dashboard/dashboard.component';
import { MecatronicConfigComponent } from './components/config/config.component';

const routes: Routes = [
  { path: 'dashboard/:id', component: MecatronicDashboardComponent },
  { path: 'config/:id', component: MecatronicConfigComponent }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MecatronicDashboardComponent,
    MecatronicConfigComponent
  ]
})
export class MecatronicModule { }
