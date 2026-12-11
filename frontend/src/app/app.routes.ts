import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { SignupComponent } from './features/auth/signup/signup.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ExploreComponent } from './features/explore/explore.component';
import { ProfileComponent } from './features/profile/profile.component';
import { CreateRepoComponent } from './features/repo/create-repo/create-repo.component';
import { RepoDetailComponent } from './features/repo/repo-detail/repo-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    canActivate: [authGuard],
    title: 'Dashboard — CodeVault',
  },
  {
    path: 'auth',
    component: LoginComponent,
    canActivate: [guestGuard],
    title: 'Sign in — CodeVault',
  },
  {
    path: 'signup',
    component: SignupComponent,
    canActivate: [guestGuard],
    title: 'Sign up — CodeVault',
  },
  {
    path: 'explore',
    component: ExploreComponent,
    canActivate: [authGuard],
    title: 'Explore — CodeVault',
  },
  {
    path: 'create',
    component: CreateRepoComponent,
    canActivate: [authGuard],
    title: 'New Repository — CodeVault',
  },
  {
    path: 'repo/:id',
    component: RepoDetailComponent,
    canActivate: [authGuard],
    title: 'Repository — CodeVault',
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard],
    title: 'Profile — CodeVault',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
