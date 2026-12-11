import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Repository } from '../../core/models/repository.model';
import { UserProfile } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { RepositoryService } from '../../core/services/repository.service';
import { UserService } from '../../core/services/user.service';
import { extractApiError } from '../../core/utils/http-error.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner/alert-banner.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { RepoCardComponent } from '../../shared/components/repo-card/repo-card.component';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [FormsModule, NavbarComponent, RepoCardComponent, AlertBannerComponent],
  templateUrl: './explore.component.html',
  styleUrl: './explore.component.css',
})
export class ExploreComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly repoService = inject(RepositoryService);
  private readonly userService = inject(UserService);

  protected readonly loading = signal(true);
  protected readonly lookupLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly allRepos = signal<Repository[]>([]);
  protected readonly users = signal<UserProfile[]>([]);

  protected readonly filterText = signal('');
  protected readonly exactNameQuery = signal('');
  protected readonly exactLookupResults = signal<Repository[] | null>(null);

  protected readonly visibleRepositories = computed(() => {
    const currentUserId = this.authService.userId();
    const query = this.filterText().trim().toLowerCase();

    return this.allRepos().filter((repo) => {
      const ownerId = typeof repo.owner === 'object' ? repo.owner?._id : repo.owner;
      const isPublic = repo.visibility !== false;
      if (!isPublic && ownerId !== currentUserId) {
        return false;
      }

      if (!query) return true;
      const ownerName =
        typeof repo.owner === 'object' && repo.owner?.username
          ? repo.owner.username.toLowerCase()
          : '';
      return (
        repo.name.toLowerCase().includes(query) ||
        (repo.description ?? '').toLowerCase().includes(query) ||
        ownerName.includes(query)
      );
    });
  });

  ngOnInit(): void {
    this.loadExploreData();
  }

  loadExploreData(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      repos: this.repoService.getAllRepositories(),
      users: this.userService.getAllUsers(),
    }).subscribe({
      next: ({ repos, users }) => {
        this.allRepos.set(repos);
        this.users.set(users);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to load explore directory.'));
      },
    });
  }

  lookupByExactName(): void {
    const name = this.exactNameQuery().trim();
    if (!name) {
      this.exactLookupResults.set(null);
      return;
    }

    this.lookupLoading.set(true);
    this.errorMessage.set(null);

    this.repoService.getRepositoriesByName(name).subscribe({
      next: (repos) => {
        const currentUserId = this.authService.userId();
        const visible = repos.filter((repo) => {
          const ownerId = typeof repo.owner === 'object' ? repo.owner?._id : repo.owner;
          return repo.visibility !== false || ownerId === currentUserId;
        });
        this.exactLookupResults.set(visible);
        this.lookupLoading.set(false);
      },
      error: (err: unknown) => {
        this.lookupLoading.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to look up repository by name.'));
      },
    });
  }

  clearExactLookup(): void {
    this.exactNameQuery.set('');
    this.exactLookupResults.set(null);
  }

  isRepoOwner(repo: Repository): boolean {
    const currentUserId = this.authService.userId();
    const ownerId = typeof repo.owner === 'object' ? repo.owner?._id : repo.owner;
    return Boolean(currentUserId && ownerId === currentUserId);
  }
}
