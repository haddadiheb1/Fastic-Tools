import { NextRequest, NextResponse } from 'next/server';
import { logger } from '../../api/utils/logger';
import { errorResponse } from '../../api/utils/error-handler';
import { getConnection } from '../../api/utils/database';

// Helper function to get URL mapping from database
async function getUrlMapping(slug: string): Promise<string | null> {
  let connection;
  try {
    connection = await getConnection();
    
    const [rows] = await connection.execute(
      'SELECT original_url FROM shortened_links WHERE slug = ? AND is_active = 1 AND (expires_at IS NULL OR expires_at > NOW()) LIMIT 1',
      [slug]
    );
    
    const results = rows as any[];
    return results.length > 0 ? results[0].original_url : null;
  } catch (error) {
    logger.error(`Error getting URL mapping from database: ${error}`);
    return null;
  } finally {
    if (connection) {
      await connection.release();
    }
  }
}

// Helper function to record click
async function recordClick(slug: string, request: NextRequest): Promise<void> {
  let connection;
  try {
    connection = await getConnection();
    
    // Update click count
    await connection.execute(
      'UPDATE shortened_links SET click_count = click_count + 1 WHERE slug = ?',
      [slug]
    );
    
    // Record click details
    const userAgent = request.headers.get('user-agent') || '';
    const referer = request.headers.get('referer') || '';
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    
    await connection.execute(
      'INSERT INTO link_clicks (slug, ip_address, user_agent, referer, clicked_at) VALUES (?, ?, ?, ?, NOW())',
      [slug, ipAddress, userAgent, referer]
    );
  } catch (error) {
    logger.error(`Error recording click: ${error}`);
  } finally {
    if (connection) {
      await connection.release();
    }
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    logger.info(`Redirect request received for slug: ${slug}`);
    
    // Get URL mapping from database
    const originalUrl = await getUrlMapping(slug);
    
    // Check if we have a mapping for this slug
    if (originalUrl) {
      logger.info(`Redirecting to: ${originalUrl}`);
      
      // Record the click (async, don't wait for it)
      recordClick(slug, request).catch(error => {
        logger.error(`Failed to record click: ${error}`);
      });
      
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