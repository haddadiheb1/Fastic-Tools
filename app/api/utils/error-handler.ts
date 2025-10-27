import { NextResponse } from 'next/server';

export interface ApiError {
  message: string;
  code?: string;
  details?: unknown;
}

/**
 * Standard error response format for API endpoints
 */
export const errorResponse = (
  error: ApiError | string,
  status = 400
): NextResponse => {
  const errorObj: ApiError = typeof error === 'string' 
    ? { message: error } 
    : error;

  return NextResponse.json(
    { 
      success: false, 
      error: errorObj 
    }, 
    { status }
  );
};

/**
 * Common error handlers
 */
export const errors = {
  badRequest: (message = 'Bad request', details?: unknown) => 
    errorResponse({ message, code: 'BAD_REQUEST', details }, 400),
  
  unauthorized: (message = 'Unauthorized', details?: unknown) => 
    errorResponse({ message, code: 'UNAUTHORIZED', details }, 401),
  
  forbidden: (message = 'Forbidden', details?: unknown) => 
    errorResponse({ message, code: 'FORBIDDEN', details }, 403),
  
  notFound: (message = 'Resource not found', details?: unknown) => 
    errorResponse({ message, code: 'NOT_FOUND', details }, 404),
  
  methodNotAllowed: (message = 'Method not allowed', details?: unknown) => 
    errorResponse({ message, code: 'METHOD_NOT_ALLOWED', details }, 405),
  
  validationError: (message = 'Validation error', details?: unknown) => 
    errorResponse({ message, code: 'VALIDATION_ERROR', details }, 422),
  
  serverError: (message = 'Internal server error', details?: unknown) => 
    errorResponse({ message, code: 'SERVER_ERROR', details }, 500),
};