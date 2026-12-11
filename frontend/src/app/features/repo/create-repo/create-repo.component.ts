import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { RepositoryService } from '../../../core/services/repository.service';
import { extractApiError } from '../../../core/utils/http-error.util';
import { AlertBannerComponent } from '../../../shared/components/alert-banner/alert-banner.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-create-repo',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NavbarComponent, AlertBannerComponent],
  templateUrl: './create-repo.component.html',
  styleUrl: './create-repo.component.css',
})
export class CreateRepoComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly repoService = inject(RepositoryService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(1)]],
    description: [''],
    visibility: [true],
    initialContent: [''],
  });

  submit(): void {
    const owner = this.authService.userId();
    if (!owner) {
      this.errorMessage.set('You must be signed in to create a repository.');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, description, visibility, initialContent } = this.form.getRawValue();
    const content = initialContent
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.repoService
      .createRepository({
        owner,
        name: name.trim(),
        description: description.trim(),
        visibility,
        content,
        issues: [],
      })
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          if (res.repositoryID) {
            void this.router.navigate(['/repo', res.repositoryID]);
          } else {
            void this.router.navigate(['/']);
          }
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          this.errorMessage.set(
            extractApiError(
              err,
              'Failed to create repository. Repository names must be unique.'
            )
          );
        },
      });
  }
}
