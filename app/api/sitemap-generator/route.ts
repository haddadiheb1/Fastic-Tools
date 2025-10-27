import { NextRequest } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';

export async function POST(request: NextRequest) {
  try {
    logger.info('Sitemap Generator API called');
    
    // Parse request body
    const body = await request.json();
    const { siteUrl, urls, lastmod, changefreq, priority } = body;
    
    // Validate required inputs
    if (!isNonEmptyString(siteUrl)) {
      return errorResponse('Site URL is required', 400);
    }
    
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return errorResponse('At least one URL is required', 400);
    }
    
    // Generate sitemap
    const sitemap = generateSitemap({
      siteUrl,
      urls,
      lastmod,
      changefreq,
      priority
    });
    
    logger.info('Sitemap generated successfully');
    return successResponse({ sitemap });
    
  } catch (error) {
    logger.error(`Error in Sitemap Generator API: ${error}`);
    return errorResponse('Failed to generate sitemap', 500);
  }
}

interface SitemapInput {
  siteUrl: string;
  urls: string[];
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

function generateSitemap(input: SitemapInput): string {
  // Validate changefreq if provided
  if (input.changefreq && !isValidChangefreq(input.changefreq)) {
    input.changefreq = 'monthly'; // Default to monthly if invalid
  }
  
  // Validate priority if provided
  if (input.priority && !isValidPriority(input.priority)) {
    input.priority = '0.5'; // Default to 0.5 if invalid
  }
  
  // Start XML document
  let sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n';
  sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  // Process each URL
  input.urls.forEach(url => {
    // Ensure URL is absolute
    const fullUrl = url.startsWith('http') ? url : new URL(url, input.siteUrl).toString();
    
    sitemap += '  <url>\n';
    sitemap += `    <loc>${escapeXml(fullUrl)}</loc>\n`;
    
    // Add lastmod if provided
    if (input.lastmod) {
      sitemap += `    <lastmod>${escapeXml(input.lastmod)}</lastmod>\n`;
    }
    
    // Add changefreq if provided
    if (input.changefreq) {
      sitemap += `    <changefreq>${escapeXml(input.changefreq)}</changefreq>\n`;
    }
    
    // Add priority if provided
    if (input.priority) {
      sitemap += `    <priority>${escapeXml(input.priority)}</priority>\n`;
    }
    
    sitemap += '  </url>\n';
  });
  
  // Close XML document
  sitemap += '</urlset>';
  
  return sitemap;
}

function isValidChangefreq(changefreq: string): boolean {
  const validValues = ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'];
  return validValues.includes(changefreq.toLowerCase());
}

function isValidPriority(priority: string): boolean {
  const num = parseFloat(priority);
  return !isNaN(num) && num >= 0 && num <= 1;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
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