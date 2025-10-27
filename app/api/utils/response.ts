import { NextResponse } from 'next/server';

/**
 * Standard success response format for API endpoints
 */
export const successResponse = (
  data: unknown,
  status = 200
): NextResponse => {
  return NextResponse.json(
    { 
      success: true, 
      data 
    }, 
    { status }
  );
};