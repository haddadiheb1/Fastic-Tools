import { NextRequest, NextResponse } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';
import { executeQuery, testConnection } from '../utils/database';
import crypto from 'crypto';

// Interface for the request body
interface CreateShortUrlRequest {
  url: string;
  customSlug?: string;
  expiresAt?: string;
  metadata?: {
    title?: string;
    description?: string;
    tags?: string[];
    userId?: string;
  };
}

// Interface for database row
interface ShortenedLink {
  id: number;
  slug: string;
  original_url: string;
  created_at: Date;
  expires_at: Date | null;
  click_count: number;
  is_active: boolean;
}

export async function POST(request: NextRequest) {
  try {
    logger.info('URL Shortener API called');
    
    // Test database connection first
    const isDbConnected = await testConnection();
    if (!isDbConnected) {
      return errorResponse('Database connection failed', 500);
    }
    
    // Parse request body
    const body: CreateShortUrlRequest = await request.json();
    const { url, customSlug, expiresAt, metadata } = body;
    
    // Validate inputs
    if (!isNonEmptyString(url)) {
      return errorResponse('Valid URL is required', 400);
    }
    
    // Validate URL format
    try {
      new URL(url);
    } catch (error) {
      return errorResponse('Invalid URL format', 400);
    }
    
    // Validate custom slug if provided
    if (customSlug && !isValidSlug(customSlug)) {
      return errorResponse('Custom slug must be 3-50 characters long and contain only letters, numbers, hyphens, and underscores', 400);
    }
    
    // Validate expiration date if provided
    let expirationDate: Date | null = null;
    if (expiresAt) {
      expirationDate = new Date(expiresAt);
      if (isNaN(expirationDate.getTime()) || expirationDate <= new Date()) {
        return errorResponse('Expiration date must be a valid future date', 400);
      }
    }
    
    // Get client information
    const clientIp = getClientIp(request);
    const userAgent = request.headers.get('user-agent') || null;
    
    // Check if URL already exists (to prevent duplicates)
    const existingUrl = await checkExistingUrl(url);
    if (existingUrl && existingUrl.is_active && (!existingUrl.expires_at || existingUrl.expires_at > new Date())) {
      logger.info(`Returning existing shortened URL for: ${url}`);
      return successResponse({
        originalUrl: url,
        shortUrl: `${getBaseDomain(request)}/s/${existingUrl.slug}`,
        shortCode: existingUrl.slug,
        createdAt: existingUrl.created_at,
        expiresAt: existingUrl.expires_at,
        clickCount: existingUrl.click_count,
        isExisting: true
      });
    }
    
    // Generate or validate short code
    let shortCode: string;
    if (customSlug) {
      // Check if custom slug is already taken
      const existingSlug = await checkExistingSlug(customSlug);
      if (existingSlug) {
        return errorResponse('Custom slug is already taken', 409);
      }
      shortCode = customSlug;
    } else {
      shortCode = await generateUniqueSlug(url);
    }
    
    // Prepare metadata for storage
    const metadataJson = metadata ? JSON.stringify(metadata) : null;
    
    // Insert new shortened URL into database
    const insertQuery = `
      INSERT INTO shortened_links (
        slug, 
        original_url, 
        expires_at
      ) VALUES (?, ?, ?)
    `;
    
    const insertParams = [
      shortCode,
      url,
      expirationDate
    ];
    
    const result = await executeQuery(insertQuery, insertParams);
    
    // Get the created record
    const createdRecord = await getShortUrlByCode(shortCode);
    if (!createdRecord) {
      throw new Error('Failed to retrieve created record');
    }
    
    const shortUrl = `${getBaseDomain(request)}/s/${shortCode}`;
    
    logger.info(`URL shortened successfully: ${shortCode} -> ${url}`);
    return successResponse({
      originalUrl: url,
      shortUrl,
      shortCode,
      createdAt: createdRecord.created_at,
      expiresAt: createdRecord.expires_at,
      clickCount: 0,
      isExisting: false
    });
    
  } catch (error) {
    logger.error(`Error in URL Shortener API: ${error}`);
    
    // Handle specific database errors
    if (error instanceof Error) {
      if (error.message.includes('Duplicate entry')) {
        return errorResponse('Short code already exists', 409);
      }
      if (error.message.includes('Connection')) {
        return errorResponse('Database connection error', 500);
      }
    }
    
    return errorResponse('Failed to shorten URL', 500);
  }
}

export async function GET(request: NextRequest) {
  try {
    // Extract the slug from the URL
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    const slug = pathParts[pathParts.length - 1];
    
    logger.info(`Redirect request received for slug: ${slug}`);
    
    // Skip if this is the base API endpoint without a slug
    if (!slug || slug === 'url-shortener') {
      return errorResponse('No short code provided', 400);
    }
    
    // Test database connection
    const isDbConnected = await testConnection();
    if (!isDbConnected) {
      return errorResponse('Database connection failed', 500);
    }
    
    // Get URL mapping from database
    const shortUrl = await getShortUrlByCode(slug);
    
    if (!shortUrl) {
      logger.warn(`No URL mapping found for slug: ${slug}`);
      return errorResponse('Short URL not found', 404);
    }
    
    // Check if URL is active
    if (!shortUrl.is_active) {
      logger.warn(`Inactive short URL accessed: ${slug}`);
      return errorResponse('Short URL has been deactivated', 410);
    }
    
    // Check if URL has expired
    if (shortUrl.expires_at && shortUrl.expires_at <= new Date()) {
      logger.warn(`Expired short URL accessed: ${slug}`);
      return errorResponse('Short URL has expired', 410);
    }
    
    // Record the click (increment click count)
    await recordClick(slug, request);
    
    const originalUrl = shortUrl.original_url;
    logger.info(`Redirecting to: ${originalUrl}`);
    
    // Return HTTP 302 redirect to the original URL
    return NextResponse.redirect(originalUrl, 302);
    
  } catch (error) {
    logger.error(`Error in URL Shortener redirect: ${error}`);
    return errorResponse('Failed to process redirect', 500);
  }
}

// Helper function to check if URL already exists
async function checkExistingUrl(url: string): Promise<ShortenedLink | null> {
  try {
    const query = 'SELECT * FROM shortened_links WHERE original_url = ? ORDER BY created_at DESC LIMIT 1';
    const results = await executeQuery<ShortenedLink[]>(query, [url]);
    return results.length > 0 ? results[0] : null;
  } catch (error) {
    logger.error(`Error checking existing URL: ${error}`);
    return null;
  }
}

// Helper function to check if slug already exists
async function checkExistingSlug(slug: string): Promise<boolean> {
  try {
    const query = 'SELECT COUNT(*) as count FROM shortened_links WHERE slug = ?';
    const results = await executeQuery<Array<{ count: number }>>(query, [slug]);
    return results[0].count > 0;
  } catch (error) {
    logger.error(`Error checking existing slug: ${error}`);
    return true; // Assume it exists to be safe
  }
}

// Helper function to get short URL by code
async function getShortUrlByCode(code: string): Promise<ShortenedLink | null> {
  try {
    const query = 'SELECT * FROM shortened_links WHERE slug = ? LIMIT 1';
    const results = await executeQuery<ShortenedLink[]>(query, [code]);
    return results.length > 0 ? results[0] : null;
  } catch (error) {
    logger.error(`Error getting short URL by code: ${error}`);
    return null;
  }
}

// Helper function to generate unique slug
async function generateUniqueSlug(url: string): Promise<string> {
  let attempts = 0;
  const maxAttempts = 10;
  
  while (attempts < maxAttempts) {
    // Generate a hash-based slug
    const hash = crypto.createHash('md5').update(url + Date.now() + Math.random()).digest('hex');
    const slug = hash.substring(0, 6);
    
    // Check if this slug already exists
    const exists = await checkExistingSlug(slug);
    if (!exists) {
      return slug;
    }
    
    attempts++;
  }
  
  // If we couldn't generate a unique slug, use a longer one
  const hash = crypto.createHash('sha256').update(url + Date.now() + Math.random()).digest('hex');
  return hash.substring(0, 12);
}

// Helper function to record a click
async function recordClick(shortCode: string, request: NextRequest): Promise<void> {
  try {
    const clientIp = getClientIp(request);
    const userAgent = request.headers.get('user-agent') || null;
    const referer = request.headers.get('referer') || null;
    
    // Update click count in shortened_links table
    const updateQuery = 'UPDATE shortened_links SET click_count = click_count + 1 WHERE slug = ?';
    await executeQuery(updateQuery, [shortCode]);
    
    // Insert click record for analytics
    const insertClickQuery = `
      INSERT INTO link_clicks (slug, ip_address, user_agent, referer) 
      VALUES (?, ?, ?, ?)
    `;
    await executeQuery(insertClickQuery, [shortCode, clientIp, userAgent, referer]);
    
    logger.info(`Click recorded for short code: ${shortCode}`);
  } catch (error) {
    // Don't fail the redirect if click recording fails
    logger.error(`Error recording click: ${error}`);
  }
}

// Helper function to validate slug format
function isValidSlug(slug: string): boolean {
  // Allow letters, numbers, hyphens, and underscores, 3-50 characters
  const slugRegex = /^[a-zA-Z0-9_-]{3,50}$/;
  return slugRegex.test(slug);
}

// Helper function to get client IP
function getClientIp(request: NextRequest): string | null {
  // Try various headers that might contain the real IP
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }
  
  const cfConnectingIp = request.headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp;
  }
  
  // Fallback to connection remote address (may not be available in all environments)
  return null;
}

// Helper function to get base domain
function getBaseDomain(request: NextRequest): string {
  const protocol = request.headers.get('x-forwarded-proto') || 'http';
  const host = request.headers.get('host') || 'localhost:3000';
  return `${protocol}://${host}`;
}

// Handle unsupported HTTP methods
export async function PUT() {
  return errorResponse('Method not allowed', 405);
}

export async function DELETE() {
  return errorResponse('Method not allowed', 405);
}

export async function PATCH() {
  return errorResponse('Method not allowed', 405);
}

export async function HEAD() {
  return errorResponse('Method not allowed', 405);
}
