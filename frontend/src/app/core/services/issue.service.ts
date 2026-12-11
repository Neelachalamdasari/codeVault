import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Issue, UpdateIssueRequest } from '../models/issue.model';

export interface BackendIssueLimitation {
  endpoint: string;
  issue: string;
}

export const BACKEND_ISSUE_LIMITATIONS: BackendIssueLimitation[] = [
  {
    endpoint: 'POST /issue/create',
    issue:
      'issueController.createIssue reads req.params.id for the required repository ObjectId, but the route /issue/create has no :id parameter.',
  },
  {
    endpoint: 'GET /issue/all',
    issue:
      'issueController.getAllIssues reads req.params.id without a :id route parameter and omits await on Issue.find({ repository: id }).',
  },
  {
    endpoint: 'DELETE /issue/delete/:id',
    issue:
      'issueController.deleteIssueById omits await on Issue.findByIdAndDelete(id), so the delete query is not awaited.',
  },
];

@Injectable({
  providedIn: 'root',
})
export class IssueService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getIssueById(id: string): Observable<Issue> {
    return this.http.get<Issue>(
      `${this.apiUrl}/issue/${encodeURIComponent(id)}`
    );
  }

  updateIssueById(id: string, payload: UpdateIssueRequest): Observable<Issue> {
    return this.http.put<Issue>(
      `${this.apiUrl}/issue/update/${encodeURIComponent(id)}`,
      payload
    );
  }
}
