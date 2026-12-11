import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { IssueService } from './issue.service';
import { UserService } from './user.service';

describe('UserService & IssueService', () => {
  let userService: UserService;
  let issueService: IssueService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    userService = TestBed.inject(UserService);
    issueService = TestBed.inject(IssueService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads and updates user profile', () => {
    userService.getUserProfile('u1').subscribe((u) => {
      expect(u.username).toBe('alice');
    });
    const getReq = httpMock.expectOne(`${environment.apiUrl}/user/userProfile/u1`);
    expect(getReq.request.method).toBe('GET');
    getReq.flush({
      _id: 'u1',
      username: 'alice',
      email: 'alice@example.com',
      repositories: [],
      followedUsers: [],
      starRepos: [],
    });

    userService
      .updateUserProfile('u1', { email: 'new@example.com' })
      .subscribe((u) => expect(u.email).toBe('new@example.com'));
    const putReq = httpMock.expectOne(`${environment.apiUrl}/user/updateProfile/u1`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({
      _id: 'u1',
      username: 'alice',
      email: 'new@example.com',
      repositories: [],
      followedUsers: [],
      starRepos: [],
    });
  });

  it('fetches and updates an issue by id', () => {
    issueService.getIssueById('i1').subscribe((issue) => {
      expect(issue.status).toBe('open');
    });
    const getReq = httpMock.expectOne(`${environment.apiUrl}/issue/i1`);
    expect(getReq.request.method).toBe('GET');
    getReq.flush({
      _id: 'i1',
      title: 'Bug',
      description: 'Details',
      status: 'open',
      repository: 'r1',
    });

    issueService
      .updateIssueById('i1', { title: 'Bug', description: 'Fixed', status: 'closed' })
      .subscribe((issue) => expect(issue.status).toBe('closed'));
    const putReq = httpMock.expectOne(`${environment.apiUrl}/issue/update/i1`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({
      _id: 'i1',
      title: 'Bug',
      description: 'Fixed',
      status: 'closed',
      repository: 'r1',
    });
  });
});
