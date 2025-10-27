import { NextRequest } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    logger.info('URL Shortener API called');
    
    // Parse request body
    const body = await request.json();
    const { url, customSlug } = body;
    
    // Validate inputs
    if (!isNonEmptyString(url)) {
      return errorResponse('Valid URL is required', 400);
    }
    
    try {
      new URL(url); // Validate URL format
    } catch (error) {
      return errorResponse('Invalid URL format', 400);
    }
    
    // Generate short URL
    const shortUrl = generateShortUrl(url, customSlug);
    
    logger.info('URL shortened successfully');
    return successResponse({ 
      originalUrl: url,
      shortUrl
    });
    
  } catch (error) {
    logger.error(`Error in URL Shortener API: ${error}`);
    return errorResponse('Failed to shorten URL', 500);
  }
}

function generateShortUrl(url: string, customSlug?: string): string {
  // Base domain for short URLs
  const baseDomain = 'https://fastic.tools/s/';
  
  // Use custom slug if provided, otherwise generate one
  const slug = customSlug || generateSlug(url);
  
  return `${baseDomain}${slug}`;
}

function generateSlug(url: string): string {
  // Generate a hash of the URL
  const hash = crypto.createHash('md5').update(url).digest('hex');
  
  // Use first 6 characters of the hash for the slug
  return hash.substring(0, 6);
}

// Handle unsupported HTTP methods
export async function GET() {
  return errorResponse('Method not allowed', 405);
}

export async function PUT() {
  return errorResponse('Method not allowed', 405);
}

export async function DELETE() {
  return errorResponse('Method not allowed', 405);
}

export async function PATCH() {
  return errorResponse('Method not allowed', 405);
}