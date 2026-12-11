import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Repository } from '../../core/models/repository.model';
import { UserProfile } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { RepositoryService } from '../../core/services/repository.service';
import { UserService } from '../../core/services/user.service';
import { extractApiError } from '../../core/utils/http-error.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner/alert-banner.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    NavbarComponent,
    AlertBannerComponent,
    ConfirmDialogComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly repoService = inject(RepositoryService);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly deleting = signal(false);
  protected readonly confirmDeleteOpen = signal(false);

  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly profile = signal<UserProfile | null>(null);
  protected readonly repositories = signal<Repository[]>([]);

  protected readonly publicCount = computed(
    () => this.repositories().filter((repo) => repo.visibility !== false).length
  );

  protected readonly privateCount = computed(
    () => this.repositories().filter((repo) => repo.visibility === false).length
  );

  protected readonly updateForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(6)]],
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    const userId = this.authService.userId();
    if (!userId) {
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      profile: this.userService.getUserProfile(userId),
      repositories: this.repoService.getUserRepositories(userId),
    }).subscribe({
      next: ({ profile, repositories }) => {
        this.profile.set(profile);
        this.repositories.set(repositories);
        this.updateForm.patchValue({
          email: profile.email,
          password: '',
        });
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Unable to load user profile.'));
      },
    });
  }

  saveProfile(): void {
    const userId = this.authService.userId();
    if (!userId) return;

    const emailControl = this.updateForm.controls.email;
    const passwordControl = this.updateForm.controls.password;
    const passwordVal = passwordControl.value.trim();

    if (emailControl.invalid || (passwordVal.length > 0 && passwordVal.length < 6)) {
      this.updateForm.markAllAsTouched();
      return;
    }

    const payload: { email?: string; password?: string } = {
      email: emailControl.value.trim(),
    };
    if (passwordVal.length > 0) {
      payload.password = passwordVal;
    }

    this.saving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.userService.updateUserProfile(userId, payload).subscribe({
      next: (updated) => {
        this.profile.set(updated);
        this.authService.updateStoredUser({ email: updated.email });
        this.updateForm.patchValue({
          email: updated.email,
          password: '',
        });
        this.saving.set(false);
        this.successMessage.set('Profile updated successfully.');
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to update profile.'));
      },
    });
  }

  confirmDeleteProfile(): void {
    const userId = this.authService.userId();
    if (!userId) return;

    this.deleting.set(true);
    this.errorMessage.set(null);

    this.userService.deleteUserProfile(userId).subscribe({
      next: () => {
        this.deleting.set(false);
        this.confirmDeleteOpen.set(false);
        this.authService.logout(true);
      },
      error: (err: unknown) => {
        this.deleting.set(false);
        this.confirmDeleteOpen.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to delete account.'));
      },
    });
  }
}
