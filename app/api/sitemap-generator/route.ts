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
    const { siteUrl, changefreq = 'weekly', priority = '0.8', maxPages = 50 } = body;
    
    // Validate required inputs
    if (!isNonEmptyString(siteUrl)) {
      return errorResponse('Site URL is required', 400);
    }
    
    // Validate maxPages
    if (maxPages && (typeof maxPages !== 'number' || maxPages < 1 || maxPages > 1000)) {
      return errorResponse('maxPages must be a number between 1 and 1000', 400);
    }
    
    // Format the base URL
    let baseUrl = siteUrl.trim();
    if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
      baseUrl = 'https://' + baseUrl;
    }
    if (baseUrl.endsWith('/')) {
      baseUrl = baseUrl.slice(0, -1);
    }
    
    // Crawl the website to discover pages
    logger.info(`Starting website crawl for: ${baseUrl}`);
    const discoveredUrls = await crawlWebsite(baseUrl, maxPages);
    
    if (discoveredUrls.length === 0) {
      return errorResponse('No pages found on the website', 404);
    }
    
    // Generate sitemap
    const sitemap = generateSitemap({
      siteUrl: baseUrl,
      urls: discoveredUrls,
      lastmod: new Date().toISOString().split('T')[0], // Current date
      changefreq,
      priority
    });
    
    logger.info(`Sitemap generated successfully with ${discoveredUrls.length} pages`);
    return successResponse({ 
      sitemap,
      discoveredPages: discoveredUrls,
      totalPages: discoveredUrls.length
    });
    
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

// Website crawling function
async function crawlWebsite(baseUrl: string, maxPages: number = 50): Promise<string[]> {
  const visitedUrls = new Set<string>();
  const urlsToVisit = [baseUrl];
  const discoveredUrls: string[] = [];
  
  try {
    const baseDomain = new URL(baseUrl).hostname;
    
    while (urlsToVisit.length > 0 && discoveredUrls.length < maxPages) {
      const currentUrl = urlsToVisit.shift();
      if (!currentUrl || visitedUrls.has(currentUrl)) continue;
      
      visitedUrls.add(currentUrl);
      
      try {
        // Fetch the page
        const response = await fetch(currentUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; SitemapBot/1.0)',
          },
          signal: AbortSignal.timeout(10000), // 10 second timeout
        });
        
        if (!response.ok) continue;
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('text/html')) continue;
        
        const html = await response.text();
        discoveredUrls.push(currentUrl);
        
        // Extract links from the HTML
        const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi;
        let match;
        
        while ((match = linkRegex.exec(html)) !== null) {
          let href = match[1];
          
          // Skip non-HTTP links
          if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
            continue;
          }
          
          // Convert relative URLs to absolute
          if (href.startsWith('/')) {
            href = baseUrl + href;
          } else if (href.startsWith('./')) {
            href = baseUrl + href.substring(1);
          } else if (!href.startsWith('http')) {
            href = baseUrl + '/' + href;
          }
          
          try {
            const linkUrl = new URL(href);
            
            // Only include URLs from the same domain
            if (linkUrl.hostname === baseDomain && 
                !visitedUrls.has(href) && 
                !urlsToVisit.includes(href) &&
                !href.includes('#') && // Skip anchor links
                !href.includes('?') && // Skip query parameters for now
                discoveredUrls.length < maxPages) {
              urlsToVisit.push(href);
            }
          } catch (e) {
            // Invalid URL, skip it
            continue;
          }
        }
      } catch (error) {
        // Skip this URL if there's an error fetching it
        logger.info(`Failed to fetch ${currentUrl}: ${error}`);
        continue;
      }
    }
    
    return discoveredUrls;
  } catch (error) {
    logger.error(`Error during website crawl: ${error}`);
    return [baseUrl]; // Return at least the base URL
  }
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