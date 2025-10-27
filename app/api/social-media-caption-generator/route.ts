import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isNonEmptyString, isOneOf } from '../utils/validation';
import { logger } from '../utils/logger';

// Supported social media platforms
const PLATFORMS = ['instagram', 'twitter', 'facebook', 'linkedin'];

// Caption styles
const CAPTION_STYLES = ['professional', 'casual', 'promotional', 'informative'];

/**
 * Social Media Caption Generator API endpoint
 * Generates captions for social media posts based on provided content and platform
 */
export async function POST(request: NextRequest) {
  try {
    logger.info('Social Media Caption Generator API request received');
    
    // Parse request body
    const body = await request.json();
    const { content, platform, style, hashtags } = body;
    
    // Validate inputs
    if (!isNonEmptyString(content)) {
      logger.warn('Social Media Caption Generator API validation failed: missing content');
      return errors.validationError('Content is required', { field: 'content' });
    }
    
    if (!isOneOf(platform, PLATFORMS)) {
      logger.warn(`Social Media Caption Generator API validation failed: invalid platform: ${platform}`);
      return errors.validationError('Invalid platform', { 
        field: 'platform',
        allowedValues: PLATFORMS 
      });
    }
    
    if (style && !isOneOf(style, CAPTION_STYLES)) {
      logger.warn(`Social Media Caption Generator API validation failed: invalid style: ${style}`);
      return errors.validationError('Invalid style', { 
        field: 'style',
        allowedValues: CAPTION_STYLES 
      });
    }
    
    // Generate caption
    const caption = generateCaption(content, platform, style || 'casual', hashtags);
    
    logger.info('Social Media Caption Generator API request successful');
    return successResponse(caption);
  } catch (error) {
    logger.error('Social Media Caption Generator API error', error);
    return errors.serverError('Failed to generate social media caption');
  }
}

/**
 * Generate a social media caption based on content and platform
 */
function generateCaption(
  content: string, 
  platform: string, 
  style: string,
  requestedHashtags?: string[]
) {
  // Extract keywords from content for hashtag generation
  const keywords = extractKeywords(content);
  
  // Generate hashtags based on keywords and requested hashtags
  const hashtags = generateHashtags(keywords, platform, requestedHashtags);
  
  // Generate caption based on platform and style
  let caption = '';
  let characterLimit = 0;
  
  switch (platform) {
    case 'instagram':
      characterLimit = 2200;
      caption = formatInstagramCaption(content, style, hashtags);
      break;
    case 'twitter':
      characterLimit = 280;
      caption = formatTwitterCaption(content, style, hashtags);
      break;
    case 'facebook':
      characterLimit = 63206;
      caption = formatFacebookCaption(content, style, hashtags);
      break;
    case 'linkedin':
      characterLimit = 3000;
      caption = formatLinkedinCaption(content, style, hashtags);
      break;
    default:
      caption = formatGenericCaption(content, style, hashtags);
  }
  
  // Ensure caption is within character limit
  if (caption.length > characterLimit) {
    caption = caption.substring(0, characterLimit - 3) + '...';
  }
  
  return {
    caption,
    platform,
    style,
    characterCount: caption.length,
    characterLimit,
    hashtags
  };
}

/**
 * Extract keywords from content
 */
function extractKeywords(content: string): string[] {
  // This is a simplified keyword extraction
  // In a real implementation, this would use NLP techniques
  
  // Remove common words and punctuation
  const commonWords = ['the', 'and', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
  const words = content.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.includes(word));
  
  // Count word frequency
  const wordFrequency: Record<string, number> = {};
  words.forEach(word => {
    wordFrequency[word] = (wordFrequency[word] || 0) + 1;
  });
  
  // Sort by frequency and take top 5
  return Object.entries(wordFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);
}

/**
 * Generate hashtags based on keywords and platform
 */
function generateHashtags(
  keywords: string[], 
  platform: string,
  requestedHashtags?: string[]
): string[] {
  // Combine requested hashtags with generated ones
  const allHashtags = [...(requestedHashtags || [])];
  
  // Add keywords as hashtags
  keywords.forEach(keyword => {
    if (!allHashtags.includes(keyword)) {
      allHashtags.push(keyword);
    }
  });
  
  // Add platform-specific popular hashtags
  const popularHashtags: Record<string, string[]> = {
    instagram: ['instagood', 'photooftheday', 'love', 'fashion', 'beautiful'],
    twitter: ['trending', 'news', 'follow', 'twittertrends'],
    facebook: ['facebook', 'share', 'community'],
    linkedin: ['career', 'business', 'networking', 'professional']
  };
  
  // Add 2 popular hashtags for the platform
  const platformHashtags = popularHashtags[platform] || [];
  for (let i = 0; i < 2 && i < platformHashtags.length; i++) {
    if (!allHashtags.includes(platformHashtags[i])) {
      allHashtags.push(platformHashtags[i]);
    }
  }
  
  // Limit hashtags based on platform
  const hashtagLimits: Record<string, number> = {
    instagram: 30,
    twitter: 5,
    facebook: 5,
    linkedin: 3
  };
  
  return allHashtags.slice(0, hashtagLimits[platform] || 10);
}

/**
 * Format caption for Instagram
 */
function formatInstagramCaption(content: string, style: string, hashtags: string[]): string {
  const formattedContent = formatContentByStyle(content, style);
  const formattedHashtags = hashtags.map(tag => `#${tag}`).join(' ');
  
  return `${formattedContent}\n\n${formattedHashtags}`;
}

/**
 * Format caption for Twitter
 */
function formatTwitterCaption(content: string, style: string, hashtags: string[]): string {
  const formattedContent = formatContentByStyle(content, style, true);
  const formattedHashtags = hashtags.map(tag => `#${tag}`).join(' ');
  
  return `${formattedContent}\n\n${formattedHashtags}`;
}

/**
 * Format caption for Facebook
 */
function formatFacebookCaption(content: string, style: string, hashtags: string[]): string {
  const formattedContent = formatContentByStyle(content, style);
  const formattedHashtags = hashtags.map(tag => `#${tag}`).join(' ');
  
  return `${formattedContent}\n\n${formattedHashtags}`;
}

/**
 * Format caption for LinkedIn
 */
function formatLinkedinCaption(content: string, style: string, hashtags: string[]): string {
  const formattedContent = formatContentByStyle(content, style);
  const formattedHashtags = hashtags.map(tag => `#${tag}`).join(' ');
  
  return `${formattedContent}\n\n${formattedHashtags}`;
}

/**
 * Format generic caption
 */
function formatGenericCaption(content: string, style: string, hashtags: string[]): string {
  const formattedContent = formatContentByStyle(content, style);
  const formattedHashtags = hashtags.map(tag => `#${tag}`).join(' ');
  
  return `${formattedContent}\n\n${formattedHashtags}`;
}

/**
 * Format content based on style
 */
function formatContentByStyle(content: string, style: string, shortened = false): string {
  // Shorten content if needed
  const processedContent = shortened && content.length > 100 
    ? content.substring(0, 97) + '...' 
    : content;
  
  // Format based on style
  switch (style) {
    case 'professional':
      return `${processedContent}`;
    case 'casual':
      return `${processedContent} 😊`;
    case 'promotional':
      return `✨ ${processedContent} ✨\nCheck it out now!`;
    case 'informative':
      return `Did you know? ${processedContent}`;
    default:
      return processedContent;
  }
}

/**
 * Handle unsupported methods
 */
export async function GET() {
  return errors.methodNotAllowed('Use POST method instead');
}

export async function PUT() {
  return errors.methodNotAllowed('Use POST method instead');
}

export async function DELETE() {
  return errors.methodNotAllowed('Use POST method instead');
}

export async function PATCH() {
  return errors.methodNotAllowed('Use POST method instead');
}