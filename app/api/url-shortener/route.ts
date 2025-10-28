import { NextRequest, NextResponse } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// File-based storage for URL mappings
const LINKS_FILE = path.join(process.cwd(), 'app/api/url-shortener/links.json');

// Helper function to read URL mappings from file
async function readUrlMappings(): Promise<Record<string, string>> {
  try {
    // Check if file exists
    if (!fs.existsSync(LINKS_FILE)) {
      // Create empty file if it doesn't exist
      fs.writeFileSync(LINKS_FILE, JSON.stringify({}), 'utf8');
      return {};
    }
    
    const data = fs.readFileSync(LINKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    logger.error(`Error reading URL mappings file: ${error}`);
    return {};
  }
}

// Helper function to write URL mappings to file
async function writeUrlMappings(mappings: Record<string, string>): Promise<void> {
  try {
    // Ensure directory exists
    const dir = path.dirname(LINKS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.writeFileSync(LINKS_FILE, JSON.stringify(mappings, null, 2), 'utf8');
  } catch (error) {
    logger.error(`Error writing URL mappings file: ${error}`);
    throw new Error('Failed to save URL mapping');
  }
}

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
    const { shortUrl, slug } = generateShortUrl(url, customSlug);
    
    // Read existing mappings
    const urlMappings = await readUrlMappings();
    
    // Store the mapping
    urlMappings[slug] = url;
    
    // Write updated mappings back to file
    await writeUrlMappings(urlMappings);
    
    logger.info(`URL shortened successfully: ${slug} -> ${url}`);
    return successResponse({ 
      originalUrl: url,
      shortUrl
    });
    
  } catch (error) {
    logger.error(`Error in URL Shortener API: ${error}`);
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
    
    // Read URL mappings from file
    const urlMappings = await readUrlMappings();
    
    // Check if we have a mapping for this slug
    if (urlMappings[slug]) {
      const originalUrl = urlMappings[slug];
      logger.info(`Redirecting to: ${originalUrl}`);
      
      // Return HTTP 302 redirect to the original URL
      return NextResponse.redirect(originalUrl, 302);
    }
    
    // If no mapping found, return a 404
    logger.warn(`No URL mapping found for slug: ${slug}`);
    return errorResponse('Short URL not found', 404);
    
  } catch (error) {
    logger.error(`Error in URL Shortener redirect: ${error}`);
    return errorResponse('Failed to process redirect', 500);
  }
}

function generateShortUrl(url: string, customSlug?: string): { shortUrl: string, slug: string } {
  // Base domain for short URLs - use /s/ path for cleaner URLs
  const baseDomain = 'http://localhost:3000/s/';
  
  // Use custom slug if provided, otherwise generate one
  const slug = customSlug || generateSlug(url);
  
  return {
    shortUrl: `${baseDomain}${slug}`,
    slug
  };
}

function generateSlug(url: string): string {
  // Generate a hash of the URL
  const hash = crypto.createHash('md5').update(url).digest('hex');
  
  // Use first 6 characters of the hash for the slug
  return hash.substring(0, 6);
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
