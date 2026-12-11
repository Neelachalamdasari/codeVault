import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Repository } from '../../core/models/repository.model';
import { AuthService } from '../../core/services/auth.service';
import { RepositoryService } from '../../core/services/repository.service';
import { extractApiError } from '../../core/utils/http-error.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner/alert-banner.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { RepoCardComponent } from '../../shared/components/repo-card/repo-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

type VisibilityFilter = 'all' | 'public' | 'private';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    NavbarComponent,
    RepoCardComponent,
    AlertBannerComponent,
    ConfirmDialogComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly repoService = inject(RepositoryService);

  protected readonly loading = signal(true);
  protected readonly busyRepoId = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly userRepos = signal<Repository[]>([]);
  protected readonly allRepos = signal<Repository[]>([]);

  protected readonly searchQuery = signal('');
  protected readonly visibilityFilter = signal<VisibilityFilter>('all');
  protected readonly pendingDelete = signal<Repository | null>(null);

  protected readonly filteredUserRepos = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const filter = this.visibilityFilter();

    return this.userRepos().filter((repo) => {
      const isPublic = repo.visibility !== false;
      if (filter === 'public' && !isPublic) return false;
      if (filter === 'private' && isPublic) return false;

      if (!query) return true;
      const nameMatch = repo.name.toLowerCase().includes(query);
      const descMatch = (repo.description ?? '').toLowerCase().includes(query);
      return nameMatch || descMatch;
    });
  });

  protected readonly publicCommunityRepos = computed(() => {
    const userId = this.authService.userId();
    return this.allRepos().filter((repo) => {
      const isPublic = repo.visibility !== false;
      const ownerId = typeof repo.owner === 'object' ? repo.owner?._id : repo.owner;
      return isPublic && ownerId !== userId;
    });
  });

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    const userId = this.authService.userId();
    if (!userId) {
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      userRepos: this.repoService.getUserRepositories(userId),
      allRepos: this.repoService.getAllRepositories(),
    }).subscribe({
      next: ({ userRepos, allRepos }) => {
        this.userRepos.set(userRepos);
        this.allRepos.set(allRepos);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to load repositories.'));
      },
    });
  }

  onToggleVisibility(repo: Repository): void {
    this.busyRepoId.set(repo._id);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.repoService.toggleVisibility(repo._id).subscribe({
      next: (res) => {
        const updated = res.repository;
        this.userRepos.update((list) =>
          list.map((item) => (item._id === updated._id ? { ...item, visibility: updated.visibility } : item))
        );
        this.allRepos.update((list) =>
          list.map((item) => (item._id === updated._id ? { ...item, visibility: updated.visibility } : item))
        );
        this.busyRepoId.set(null);
        this.successMessage.set(
          `Visibility for "${repo.name}" set to ${updated.visibility !== false ? 'Public' : 'Private'}.`
        );
      },
      error: (err: unknown) => {
        this.busyRepoId.set(null);
        this.errorMessage.set(extractApiError(err, 'Unable to toggle repository visibility.'));
      },
    });
  }

  requestDelete(repo: Repository): void {
    this.pendingDelete.set(repo);
  }

  cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const target = this.pendingDelete();
    if (!target) return;

    this.busyRepoId.set(target._id);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.repoService.deleteRepository(target._id).subscribe({
      next: () => {
        this.userRepos.update((list) => list.filter((item) => item._id !== target._id));
        this.allRepos.update((list) => list.filter((item) => item._id !== target._id));
        this.busyRepoId.set(null);
        this.pendingDelete.set(null);
        this.successMessage.set(`Repository "${target.name}" deleted.`);
      },
      error: (err: unknown) => {
        this.busyRepoId.set(null);
        this.pendingDelete.set(null);
        this.errorMessage.set(extractApiError(err, 'Unable to delete repository.'));
      },
    });
  }
}
