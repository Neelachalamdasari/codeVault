import { HttpErrorResponse } from '@angular/common/http';

export function extractApiError(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Unable to reach the CodeVault API server. Verify the backend is running on http://localhost:3002.';
    }

    const payload = error.error;
    if (typeof payload === 'string' && payload.trim()) {
      return payload;
    }

    if (payload && typeof payload === 'object') {
      const record = payload as Record<string, unknown>;
      if (typeof record['message'] === 'string' && record['message'].trim()) {
        return record['message'];
      }
      if (typeof record['error'] === 'string' && record['error'].trim()) {
        return record['error'];
      }
    }

    return error.message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
