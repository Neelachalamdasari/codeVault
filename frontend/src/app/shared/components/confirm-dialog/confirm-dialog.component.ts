import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open()) {
      <div class="backdrop" (click)="!busy() && cancelled.emit()">
        <div
          class="dialog card"
          role="dialog"
          aria-modal="true"
          (click)="$event.stopPropagation()"
        >
          <h3 class="dialog-title">{{ title() }}</h3>
          <p class="dialog-message">{{ message() }}</p>
          <div class="dialog-actions">
            <button
              type="button"
              class="btn btn-secondary"
              [disabled]="busy()"
              (click)="cancelled.emit()"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-danger-solid"
              [disabled]="busy()"
              (click)="confirmed.emit()"
            >
              {{ busy() ? 'Working...' : confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(1, 4, 9, 0.72);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 1000;
      }

      .dialog {
        width: 100%;
        max-width: 440px;
        background-color: var(--bg-surface);
        box-shadow: var(--shadow-md);
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .dialog-title {
        font-size: 17px;
        color: var(--text-primary);
      }

      .dialog-message {
        font-size: 14px;
        color: var(--text-secondary);
      }

      .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-top: 4px;
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  readonly open = input<boolean>(false);
  readonly title = input<string>('Confirm action');
  readonly message = input<string>('Are you sure you want to continue?');
  readonly confirmLabel = input<string>('Confirm');
  readonly busy = input<boolean>(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
