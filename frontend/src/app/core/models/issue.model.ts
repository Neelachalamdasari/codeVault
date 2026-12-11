export type IssueStatus = 'open' | 'closed';

export interface Issue {
  _id: string;
  title: string;
  description: string;
  status: IssueStatus;
  repository: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateIssueRequest {
  title: string;
  description: string;
  status: IssueStatus;
}
