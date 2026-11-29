import { HttpErrorResponse } from '@angular/common/http';

/** RFC 9457 Problem Details, as returned by the Spring Boot API. */
export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  /** Field -> message map, present on validation errors. */
  errors?: Record<string, string>;
}

/** Normalized error exposed to the whole application. */
export interface ApiError {
  status: number;
  title: string;
  message: string;
  fieldErrors: Record<string, string>;
}

export function toApiError(error: HttpErrorResponse): ApiError {
  if (error.status === 0) {
    return {
      status: 0,
      title: 'Network error',
      message: 'The server is unreachable. Check that the API is running.',
      fieldErrors: {},
    };
  }

  const problem = isProblemDetail(error.error) ? error.error : undefined;

  return {
    status: error.status,
    title: problem?.title || error.statusText || 'Error',
    message: problem?.detail || 'An unexpected error occurred.',
    fieldErrors: problem?.errors ?? {},
  };
}

export function hasFieldErrors(error: ApiError): boolean {
  return Object.keys(error.fieldErrors).length > 0;
}

function isProblemDetail(value: unknown): value is ProblemDetail {
  return typeof value === 'object' && value !== null && ('title' in value || 'detail' in value);
}