import { NextRequest } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';

export async function POST(request: NextRequest) {
  try {
    logger.info('Meta Tag Generator API called');
    
    // Parse request body
    const body = await request.json();
    const { title, description, keywords, author, viewport, robots, ogTitle, ogDescription, ogImage, ogUrl, twitterCard, twitterTitle, twitterDescription, twitterImage } = body;
    
    // Validate required inputs
    if (!isNonEmptyString(title)) {
      return errorResponse('Title is required', 400);
    }
    
    // Generate meta tags
    const metaTags = generateMetaTags({
      title,
      description,
      keywords,
      author,
      viewport,
      robots,
      ogTitle,
      ogDescription,
      ogImage,
      ogUrl,
      twitterCard,
      twitterTitle,
      twitterDescription,
      twitterImage
    });
    
    logger.info('Meta tags generated successfully');
    return successResponse({ metaTags });
    
  } catch (error) {
    logger.error(`Error in Meta Tag Generator API: ${error}`);
    return errorResponse('Failed to generate meta tags', 500);
  }
}

interface MetaTagsInput {
  title: string;
  description?: string;
  keywords?: string;
  author?: string;
  viewport?: string;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
}

function generateMetaTags(input: MetaTagsInput) {
  const metaTags = {
    basic: [] as string[],
    openGraph: [] as string[],
    twitter: [] as string[]
  };
  
  // Basic meta tags
  metaTags.basic.push(`<title>${escapeHtml(input.title)}</title>`);
  
  if (input.description) {
    metaTags.basic.push(`<meta name="description" content="${escapeHtml(input.description)}" />`);
  }
  
  if (input.keywords) {
    metaTags.basic.push(`<meta name="keywords" content="${escapeHtml(input.keywords)}" />`);
  }
  
  if (input.author) {
    metaTags.basic.push(`<meta name="author" content="${escapeHtml(input.author)}" />`);
  }
  
  // Add viewport meta tag (default if not provided)
  const viewport = input.viewport || 'width=device-width, initial-scale=1.0';
  metaTags.basic.push(`<meta name="viewport" content="${escapeHtml(viewport)}" />`);
  
  // Add robots meta tag if provided
  if (input.robots) {
    metaTags.basic.push(`<meta name="robots" content="${escapeHtml(input.robots)}" />`);
  }
  
  // Open Graph meta tags
  metaTags.openGraph.push(`<meta property="og:title" content="${escapeHtml(input.ogTitle || input.title)}" />`);
  
  if (input.ogDescription || input.description) {
    metaTags.openGraph.push(`<meta property="og:description" content="${escapeHtml(input.ogDescription || input.description || '')}" />`);
  }
  
  metaTags.openGraph.push(`<meta property="og:type" content="website" />`);
  
  if (input.ogUrl) {
    metaTags.openGraph.push(`<meta property="og:url" content="${escapeHtml(input.ogUrl)}" />`);
  }
  
  if (input.ogImage) {
    metaTags.openGraph.push(`<meta property="og:image" content="${escapeHtml(input.ogImage)}" />`);
  }
  
  // Twitter Card meta tags
  const twitterCard = input.twitterCard || 'summary';
  metaTags.twitter.push(`<meta name="twitter:card" content="${escapeHtml(twitterCard)}" />`);
  
  metaTags.twitter.push(`<meta name="twitter:title" content="${escapeHtml(input.twitterTitle || input.ogTitle || input.title)}" />`);
  
  if (input.twitterDescription || input.ogDescription || input.description) {
    metaTags.twitter.push(`<meta name="twitter:description" content="${escapeHtml(input.twitterDescription || input.ogDescription || input.description || '')}" />`);
  }
  
  if (input.twitterImage || input.ogImage) {
    metaTags.twitter.push(`<meta name="twitter:image" content="${escapeHtml(input.twitterImage || input.ogImage || '')}" />`);
  }
  
  // Combine all meta tags
  const allMetaTags = [
    ...metaTags.basic,
    ...metaTags.openGraph,
    ...metaTags.twitter
  ];
  
  return {
    metaTagsArray: allMetaTags,
    metaTagsString: allMetaTags.join('\n'),
    categorized: metaTags
  };
}

function escapeHtml(str?: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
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