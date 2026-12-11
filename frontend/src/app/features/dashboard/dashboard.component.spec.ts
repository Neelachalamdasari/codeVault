import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { RepositoryService } from '../../core/services/repository.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  beforeEach(async () => {
    const repoServiceStub = {
      getUserRepositories: () =>
        of([
          {
            _id: 'r1',
            name: 'cli-core',
            description: 'Core VCS engine',
            visibility: true,
            content: ['init.js'],
            issues: [],
            owner: 'u1',
          },
          {
            _id: 'r2',
            name: 'private-notes',
            description: 'Secret vault',
            visibility: false,
            content: [],
            issues: [],
            owner: 'u1',
          },
        ]),
      getAllRepositories: () =>
        of([
          {
            _id: 'r3',
            name: 'community-lib',
            description: 'Shared library',
            visibility: true,
            content: [],
            issues: [],
            owner: { _id: 'u2', username: 'bob' },
          },
        ]),
    };

    const authStub = {
      userId: () => 'u1',
      user: () => ({ _id: 'u1', username: 'alice', email: 'alice@example.com' }),
      logout: jasmine.createSpy('logout'),
    };

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        { provide: RepositoryService, useValue: repoServiceStub },
        { provide: AuthService, useValue: authStub },
      ],
    }).compileComponents();
  });

  it('renders user repositories and public community repositories', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('cli-core');
    expect(text).toContain('private-notes');
    expect(text).toContain('community-lib');
  });
});
