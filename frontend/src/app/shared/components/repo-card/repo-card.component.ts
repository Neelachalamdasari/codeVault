import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Repository } from '../../../core/models/repository.model';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  selector: 'app-repo-card',
  standalone: true,
  imports: [RouterLink, DatePipe, StatusBadgeComponent],
  template: `
    <article class="repo-card card">
      <div class="repo-card-header">
        <div class="repo-title-group">
          <a class="repo-title" [routerLink]="['/repo', repo()._id]">
            {{ repo().name }}
          </a>
          <app-status-badge [variant]="isPublic() ? 'public' : 'private'">
            {{ isPublic() ? 'Public' : 'Private' }}
          </app-status-badge>
        </div>

        @if (isOwner()) {
          <div class="repo-actions">
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              [disabled]="busy()"
              (click)="toggleVisibility.emit(repo())"
            >
              Make {{ isPublic() ? 'Private' : 'Public' }}
            </button>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              [disabled]="busy()"
              (click)="deleteRepo.emit(repo())"
            >
              Delete
            </button>
          </div>
        }
      </div>

      <p class="repo-description">
        {{ repo().description || 'No description provided.' }}
      </p>

      <div class="repo-meta">
        @if (ownerName(); as owner) {
          <span>Owner: <strong>{{ owner }}</strong></span>
        }
        <span>Content entries: {{ repo().content.length }}</span>
        <span>Issues: {{ repo().issues.length }}</span>
        @if (repo().updatedAt) {
          <span>Updated {{ repo().updatedAt | date: 'mediumDate' }}</span>
        }
      </div>
    </article>
  `,
  styles: [
    `
      .repo-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: border-color 0.15s ease;
      }

      .repo-card:hover {
        border-color: #444c56;
      }

      .repo-card-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }

      .repo-title-group {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }

      .repo-title {
        font-size: 17px;
        font-weight: 600;
        color: var(--accent-blue);
      }

      .repo-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .repo-description {
        color: var(--text-secondary);
        font-size: 14px;
      }

      .repo-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 14px;
        font-size: 12.5px;
        color: var(--text-muted);
        padding-top: 4px;
        border-top: 1px solid var(--border-muted);
      }

      .repo-meta strong {
        color: var(--text-secondary);
        font-weight: 600;
      }
    `,
  ],
})
export class RepoCardComponent {
  readonly repo = input.required<Repository>();
  readonly isOwner = input<boolean>(false);
  readonly busy = input<boolean>(false);

  readonly toggleVisibility = output<Repository>();
  readonly deleteRepo = output<Repository>();

  protected readonly isPublic = computed(() => this.repo().visibility !== false);

  protected readonly ownerName = computed(() => {
    const owner = this.repo().owner;
    if (typeof owner === 'object' && owner !== null && 'username' in owner) {
      return owner.username;
    }
    return null;
  });
}
