import { NextRequest, NextResponse } from 'next/server';
import { logger } from '../../api/utils/logger';
import { errorResponse } from '../../api/utils/error-handler';
import fs from 'fs';
import path from 'path';

// File-based storage for URL mappings
const LINKS_FILE = path.join(process.cwd(), 'app/api/url-shortener/links.json');

// Helper function to read URL mappings from file
async function readUrlMappings(): Promise<Record<string, string>> {
  try {
    // Check if file exists
    if (!fs.existsSync(LINKS_FILE)) {
      return {};
    }
    
    const data = fs.readFileSync(LINKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    logger.error(`Error reading URL mappings file: ${error}`);
    return {};
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    logger.info(`Redirect request received for slug: ${slug}`);
    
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
    return new NextResponse('Short URL not found', { status: 404 });
    
  } catch (error) {
    logger.error(`Error in URL Shortener redirect: ${error}`);
    return new NextResponse('Failed to process redirect', { status: 500 });
  }
}