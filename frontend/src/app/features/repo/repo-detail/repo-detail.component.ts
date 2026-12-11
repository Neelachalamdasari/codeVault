import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Issue, IssueStatus } from '../../../core/models/issue.model';
import { Repository } from '../../../core/models/repository.model';
import { AuthService } from '../../../core/services/auth.service';
import {
  BACKEND_ISSUE_LIMITATIONS,
  IssueService,
} from '../../../core/services/issue.service';
import { RepositoryService } from '../../../core/services/repository.service';
import { extractApiError } from '../../../core/utils/http-error.util';
import { AlertBannerComponent } from '../../../shared/components/alert-banner/alert-banner.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-repo-detail',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    NavbarComponent,
    StatusBadgeComponent,
    AlertBannerComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './repo-detail.component.html',
  styleUrl: './repo-detail.component.css',
})
export class RepoDetailComponent implements OnInit {
  readonly id = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly repoService = inject(RepositoryService);
  private readonly issueService = inject(IssueService);

  protected readonly loading = signal(true);
  protected readonly savingRepo = signal(false);
  protected readonly togglingVisibility = signal(false);
  protected readonly deletingRepo = signal(false);
  protected readonly confirmDeleteOpen = signal(false);

  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly repository = signal<Repository | null>(null);

  // Issue state (backed by GET /issue/:id and PUT /issue/update/:id)
  protected readonly issueLimitations = BACKEND_ISSUE_LIMITATIONS;
  protected readonly issueLookupId = signal('');
  protected readonly loadingIssue = signal(false);
  protected readonly savingIssue = signal(false);
  protected readonly issueError = signal<string | null>(null);
  protected readonly issueSuccess = signal<string | null>(null);
  protected readonly selectedIssue = signal<Issue | null>(null);

  protected readonly updateRepoForm = this.fb.nonNullable.group({
    description: [''],
    content: ['', [Validators.required]],
  });

  protected readonly updateIssueForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    description: ['', [Validators.required]],
    status: ['open' as IssueStatus, [Validators.required]],
  });

  protected readonly isPublic = computed(() => this.repository()?.visibility !== false);

  protected readonly ownerId = computed(() => {
    const owner = this.repository()?.owner;
    if (!owner) return null;
    return typeof owner === 'object' ? owner._id : owner;
  });

  protected readonly ownerUsername = computed(() => {
    const owner = this.repository()?.owner;
    if (owner && typeof owner === 'object' && 'username' in owner) {
      return owner.username;
    }
    return this.ownerId() ?? 'Unknown';
  });

  protected readonly isOwner = computed(() => {
    const currentUserId = this.authService.userId();
    const ownerId = this.ownerId();
    return Boolean(currentUserId && ownerId && currentUserId === ownerId);
  });

  protected readonly populatedIssues = computed<Issue[]>(() => {
    const issues = this.repository()?.issues ?? [];
    return issues.filter((item): item is Issue => typeof item === 'object' && item !== null);
  });

  protected readonly rawIssueIds = computed<string[]>(() => {
    const issues = this.repository()?.issues ?? [];
    return issues.filter((item): item is string => typeof item === 'string');
  });

  ngOnInit(): void {
    this.loadRepository();
  }

  loadRepository(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.repoService.getRepositoryById(this.id()).subscribe({
      next: (repo) => {
        this.repository.set(repo);
        if (repo) {
          this.updateRepoForm.patchValue({
            description: repo.description ?? '',
            content: '',
          });
        }
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Unable to load repository details.'));
      },
    });
  }

  onToggleVisibility(): void {
    const repo = this.repository();
    if (!repo) return;

    this.togglingVisibility.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.repoService.toggleVisibility(repo._id).subscribe({
      next: (res) => {
        this.repository.update((current) =>
          current ? { ...current, visibility: res.repository.visibility } : current
        );
        this.togglingVisibility.set(false);
        this.successMessage.set(
          `Repository visibility is now ${res.repository.visibility !== false ? 'Public' : 'Private'}.`
        );
      },
      error: (err: unknown) => {
        this.togglingVisibility.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to toggle visibility.'));
      },
    });
  }

  saveRepositoryUpdate(): void {
    const repo = this.repository();
    if (!repo) return;

    if (this.updateRepoForm.invalid) {
      this.updateRepoForm.markAllAsTouched();
      return;
    }

    const { description, content } = this.updateRepoForm.getRawValue();
    this.savingRepo.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.repoService
      .updateRepository(repo._id, {
        description: description.trim(),
        content: content.trim(),
      })
      .subscribe({
        next: (res) => {
          this.repository.update((current) =>
            current
              ? {
                  ...current,
                  description: res.repository.description,
                  content: res.repository.content,
                  updatedAt: res.repository.updatedAt,
                }
              : current
          );
          this.updateRepoForm.patchValue({ content: '' });
          this.updateRepoForm.controls.content.markAsUntouched();
          this.savingRepo.set(false);
          this.successMessage.set('Repository updated successfully.');
        },
        error: (err: unknown) => {
          this.savingRepo.set(false);
          this.errorMessage.set(extractApiError(err, 'Failed to update repository.'));
        },
      });
  }

  confirmDeleteRepository(): void {
    const repo = this.repository();
    if (!repo) return;

    this.deletingRepo.set(true);
    this.errorMessage.set(null);

    this.repoService.deleteRepository(repo._id).subscribe({
      next: () => {
        this.deletingRepo.set(false);
        this.confirmDeleteOpen.set(false);
        void this.router.navigate(['/']);
      },
      error: (err: unknown) => {
        this.deletingRepo.set(false);
        this.confirmDeleteOpen.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to delete repository.'));
      },
    });
  }

  loadIssueById(issueId?: string): void {
    const targetId = (issueId ?? this.issueLookupId()).trim();
    if (!targetId) {
      this.issueError.set('Enter an issue ID to load.');
      return;
    }

    this.loadingIssue.set(true);
    this.issueError.set(null);
    this.issueSuccess.set(null);

    this.issueService.getIssueById(targetId).subscribe({
      next: (issue) => {
        this.selectedIssue.set(issue);
        this.updateIssueForm.setValue({
          title: issue.title,
          description: issue.description,
          status: issue.status,
        });
        this.loadingIssue.set(false);
      },
      error: (err: unknown) => {
        this.loadingIssue.set(false);
        this.issueError.set(extractApiError(err, 'Failed to fetch issue by ID.'));
      },
    });
  }

  saveIssueUpdate(): void {
    const issue = this.selectedIssue();
    if (!issue) return;

    if (this.updateIssueForm.invalid) {
      this.updateIssueForm.markAllAsTouched();
      return;
    }

    this.savingIssue.set(true);
    this.issueError.set(null);
    this.issueSuccess.set(null);

    this.issueService
      .updateIssueById(issue._id, this.updateIssueForm.getRawValue())
      .subscribe({
        next: (updated) => {
          this.selectedIssue.set(updated);
          this.repository.update((current) => {
            if (!current) return current;
            const nextIssues = current.issues.map((item) =>
              typeof item === 'object' && item._id === updated._id ? updated : item
            );
            return { ...current, issues: nextIssues };
          });
          this.savingIssue.set(false);
          this.issueSuccess.set('Issue updated successfully.');
        },
        error: (err: unknown) => {
          this.savingIssue.set(false);
          this.issueError.set(extractApiError(err, 'Failed to update issue.'));
        },
      });
  }

  clearSelectedIssue(): void {
    this.selectedIssue.set(null);
    this.issueError.set(null);
    this.issueSuccess.set(null);
  }
}
