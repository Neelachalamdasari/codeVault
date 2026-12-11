import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { RepositoryService } from './repository.service';

describe('RepositoryService', () => {
  let service: RepositoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RepositoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('maps 404 from /repo/user/:userID to an empty array', () => {
    let result: unknown;
    service.getUserRepositories('u1').subscribe((repos) => (result = repos));

    const req = httpMock.expectOne(`${environment.apiUrl}/repo/user/u1`);
    req.flush({ error: 'User Repositories not found!' }, { status: 404, statusText: 'Not Found' });

    expect(result).toEqual([]);
  });

  it('unwraps array response from GET /repo/:id', () => {
    let foundName: string | undefined;
    service.getRepositoryById('r1').subscribe((repo) => (foundName = repo?.name));

    const req = httpMock.expectOne(`${environment.apiUrl}/repo/r1`);
    req.flush([
      {
        _id: 'r1',
        name: 'alpha',
        content: [],
        issues: [],
        owner: 'u1',
        visibility: true,
      },
    ]);

    expect(foundName).toBe('alpha');
  });

  it('toggles visibility via PATCH /repo/toggle/:id', () => {
    let toggledVisibility: boolean | undefined;
    service.toggleVisibility('r1').subscribe((res) => {
      toggledVisibility = res.repository.visibility;
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/repo/toggle/r1`);
    expect(req.request.method).toBe('PATCH');
    req.flush({
      message: 'Repository visibility toggled successfully!',
      repository: {
        _id: 'r1',
        name: 'alpha',
        content: [],
        issues: [],
        owner: 'u1',
        visibility: false,
      },
    });

    expect(toggledVisibility).toBeFalse();
  });
});
