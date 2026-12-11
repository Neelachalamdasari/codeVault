import { Component, input, output } from '@angular/core';

export type AlertType = 'error' | 'success' | 'warning' | 'info';

@Component({
  selector: 'app-alert-banner',
  standalone: true,
  template: `
    @if (message()) {
      <div class="alert" [class]="'alert alert-' + type()" role="alert">
        <span class="alert-text">{{ message() }}</span>
        @if (dismissible()) {
          <button
            type="button"
            class="alert-close"
            (click)="dismissed.emit()"
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        }
      </div>
    }
  `,
  styles: [
    `
      .alert {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 11px 14px;
        border-radius: var(--radius-sm);
        border: 1px solid transparent;
        font-size: 13.5px;
      }

      .alert-error {
        background-color: var(--accent-red-bg);
        border-color: rgba(248, 81, 73, 0.4);
        color: #ffa198;
      }

      .alert-success {
        background-color: var(--accent-green-bg);
        border-color: rgba(63, 185, 80, 0.4);
        color: #7ee787;
      }

      .alert-warning {
        background-color: var(--accent-amber-bg);
        border-color: rgba(210, 153, 34, 0.45);
        color: #f0c969;
      }

      .alert-info {
        background-color: var(--accent-blue-bg);
        border-color: rgba(88, 166, 255, 0.4);
        color: #a5d6ff;
      }

      .alert-close {
        background: none;
        border: none;
        color: inherit;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
        padding: 0 2px;
      }
    `,
  ],
})
export class AlertBannerComponent {
  readonly type = input<AlertType>('info');
  readonly message = input<string | null>(null);
  readonly dismissible = input<boolean>(false);
  readonly dismissed = output<void>();
}
