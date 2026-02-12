import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { VoterDashboardComponent } from './components/voter-dashboard/voter-dashboard.component';
import { AdminDashboardComponent } from './components/admin/admin-dashboard/admin-dashboard.component';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import { CreateMeetingComponent } from './components/admin/create-meeting/create-meeting.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent,
    title: 'Bejelentkezés - Szavazórendszer'
  },
  {
    path: 'voter',
    component: VoterDashboardComponent,
    canActivate: [authGuard], // Csak bejelentkezve érhető el
    title: 'Szavazás - Tulajdonosi felület'
  },
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [authGuard, adminGuard], // Bejelentkezve ÉS admin joggal érhető el
    title: 'Adminisztráció - Közös képviselő'
  },
  {
    path: '**', // Ha nem létező oldalra navigál
    redirectTo: 'login'
  },
  {
  path: 'admin/create-meeting',
  component: CreateMeetingComponent,
  canActivate: [authGuard, adminGuard]
}
];