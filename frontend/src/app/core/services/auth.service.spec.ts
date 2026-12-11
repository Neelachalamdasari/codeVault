import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

function makeJwt(expOffsetSeconds: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      id: 'user-1',
      exp: Math.floor(Date.now() / 1000) + expOffsetSeconds,
    })
  );
  return `${header}.${payload}.sig`;
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    localStorage.clear();
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: routerSpy },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('persists token and user on login', () => {
    const token = makeJwt(3600);
    service.login({ email: 'dev@codevault.io', password: 'secret' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/user/login`);
    expect(req.request.method).toBe('POST');
    req.flush({
      token,
      user: { _id: 'user-1', username: 'dev', email: 'dev@codevault.io' },
    });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.userId()).toBe('user-1');
    expect(localStorage.getItem('token')).toBe(token);
  });

  it('persists token and user on signup', () => {
    const token = makeJwt(3600);
    service
      .signup({ username: 'dev', email: 'dev@codevault.io', password: 'secret' })
      .subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/user/signup`);
    expect(req.request.method).toBe('POST');
    req.flush({
      token,
      user: { _id: 'user-2', username: 'dev', email: 'dev@codevault.io' },
    });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.user()?.username).toBe('dev');
  });

  it('clears storage and navigates to /auth on logout', () => {
    localStorage.setItem('token', makeJwt(3600));
    localStorage.setItem('userId', 'user-1');

    service.logout(true);

    expect(service.isAuthenticated()).toBeFalse();
    expect(localStorage.getItem('token')).toBeNull();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth']);
  });
});
