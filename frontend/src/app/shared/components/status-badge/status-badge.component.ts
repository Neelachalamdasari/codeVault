import { Component, input } from '@angular/core';

export type BadgeVariant = 'public' | 'private' | 'open' | 'closed' | 'neutral';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="badge" [class]="'badge badge-' + variant()">
      <span class="dot"></span>
      <ng-content />
    </span>
  `,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
        border: 1px solid var(--border-default);
        color: var(--text-secondary);
        background: transparent;
        white-space: nowrap;
      }

      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background-color: currentColor;
      }

      .badge-public {
        color: #3fb950;
        border-color: rgba(63, 185, 80, 0.4);
        background-color: rgba(46, 160, 67, 0.12);
      }

      .badge-private {
        color: #d29922;
        border-color: rgba(210, 153, 34, 0.4);
        background-color: rgba(210, 153, 34, 0.12);
      }

      .badge-open {
        color: #3fb950;
        border-color: rgba(63, 185, 80, 0.4);
        background-color: rgba(46, 160, 67, 0.12);
      }

      .badge-closed {
        color: #a371f7;
        border-color: rgba(163, 113, 247, 0.4);
        background-color: rgba(163, 113, 247, 0.12);
      }

      .badge-neutral {
        color: var(--text-secondary);
        border-color: var(--border-default);
        background-color: rgba(139, 148, 158, 0.08);
      }
    `,
  ],
})
export class StatusBadgeComponent {
  readonly variant = input<BadgeVariant>('neutral');
}
