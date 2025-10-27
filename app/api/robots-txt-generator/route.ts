import { NextRequest } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';

export async function POST(request: NextRequest) {
  try {
    logger.info('Robots.txt Generator API called');
    
    // Parse request body
    const body = await request.json();
    const { 
      siteUrl,
      allowAll,
      disallowAll,
      customRules,
      sitemapUrl,
      crawlDelay,
      userAgents
    } = body;
    
    // Validate required inputs
    if (!isNonEmptyString(siteUrl)) {
      return errorResponse('Site URL is required', 400);
    }
    
    // Generate robots.txt content
    const robotsTxt = generateRobotsTxt({
      siteUrl,
      allowAll,
      disallowAll,
      customRules,
      sitemapUrl,
      crawlDelay,
      userAgents
    });
    
    logger.info('Robots.txt generated successfully');
    return successResponse({ robotsTxt });
    
  } catch (error) {
    logger.error(`Error in Robots.txt Generator API: ${error}`);
    return errorResponse('Failed to generate robots.txt', 500);
  }
}

interface RobotsTxtInput {
  siteUrl: string;
  allowAll?: boolean;
  disallowAll?: boolean;
  customRules?: Array<{
    userAgent: string;
    allow?: string[];
    disallow?: string[];
  }>;
  sitemapUrl?: string;
  crawlDelay?: number;
  userAgents?: string[];
}

function generateRobotsTxt(input: RobotsTxtInput): string {
  let robotsTxt = '';
  
  // Handle predefined cases first
  if (input.disallowAll) {
    robotsTxt += 'User-agent: *\n';
    robotsTxt += 'Disallow: /\n\n';
  } else if (input.allowAll) {
    robotsTxt += 'User-agent: *\n';
    robotsTxt += 'Allow: /\n\n';
  } else {
    // Handle custom rules
    if (input.customRules && input.customRules.length > 0) {
      input.customRules.forEach(rule => {
        robotsTxt += `User-agent: ${rule.userAgent}\n`;
        
        // Add crawl delay if specified
        if (input.crawlDelay && input.crawlDelay > 0) {
          robotsTxt += `Crawl-delay: ${input.crawlDelay}\n`;
        }
        
        // Add allow rules
        if (rule.allow && rule.allow.length > 0) {
          rule.allow.forEach(path => {
            robotsTxt += `Allow: ${path}\n`;
          });
        }
        
        // Add disallow rules
        if (rule.disallow && rule.disallow.length > 0) {
          rule.disallow.forEach(path => {
            robotsTxt += `Disallow: ${path}\n`;
          });
        }
        
        robotsTxt += '\n';
      });
    } else if (input.userAgents && input.userAgents.length > 0) {
      // Handle simple user agents list
      input.userAgents.forEach(agent => {
        robotsTxt += `User-agent: ${agent}\n`;
        
        // Add crawl delay if specified
        if (input.crawlDelay && input.crawlDelay > 0) {
          robotsTxt += `Crawl-delay: ${input.crawlDelay}\n`;
        }
        
        robotsTxt += 'Allow: /\n\n';
      });
    } else {
      // Default case - allow all for all user agents
      robotsTxt += 'User-agent: *\n';
      
      // Add crawl delay if specified
      if (input.crawlDelay && input.crawlDelay > 0) {
        robotsTxt += `Crawl-delay: ${input.crawlDelay}\n`;
      }
      
      robotsTxt += 'Allow: /\n\n';
    }
  }
  
  // Add sitemap if provided
  if (input.sitemapUrl) {
    robotsTxt += `Sitemap: ${input.sitemapUrl}\n\n`;
  } else if (input.siteUrl) {
    // Generate default sitemap URL if site URL is provided
    const siteUrl = input.siteUrl.endsWith('/') ? input.siteUrl : `${input.siteUrl}/`;
    robotsTxt += `Sitemap: ${siteUrl}sitemap.xml\n\n`;
  }
  
  // Add host directive
  if (input.siteUrl) {
    const host = new URL(input.siteUrl).hostname;
    robotsTxt += `Host: ${host}\n`;
  }
  
  return robotsTxt.trim();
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