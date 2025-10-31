import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isNonEmptyString, isOneOf } from '../utils/validation';
import { logger } from '../utils/logger';

// Supported social media platforms
const PLATFORMS = ['instagram', 'twitter', 'facebook', 'linkedin'];

// Caption styles
const CAPTION_STYLES = ['professional', 'casual', 'promotional', 'informative'];

// MiniMax M2 API Configuration
const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;
const MINIMAX_API_URL = "https://openrouter.ai/api/v1";
const MINIMAX_MODEL = "minimax/minimax-m2:free";

// Validate API key
if (!MINIMAX_API_KEY) {
  console.error('❌ MINIMAX_API_KEY not configured in environment variables');
}

// Platform-specific configurations
const PLATFORM_CONFIGS = {
  instagram: {
    characterLimit: 2200,
    hashtagLimit: 30,
    tone: 'visual and engaging',
    features: ['hashtags', 'emojis', 'line_breaks']
  },
  twitter: {
    characterLimit: 280,
    hashtagLimit: 5,
    tone: 'concise and impactful',
    features: ['hashtags', 'brevity']
  },
  facebook: {
    characterLimit: 63206,
    hashtagLimit: 5,
    tone: 'conversational and community-focused',
    features: ['hashtags', 'engagement']
  },
  linkedin: {
    characterLimit: 3000,
    hashtagLimit: 3,
    tone: 'professional and insightful',
    features: ['hashtags', 'professional_language']
  }
};

/**
 * Social Media Caption Generator API endpoint
 * Generates AI-powered captions for social media posts using MiniMax M2
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    logger.info('Social Media Caption Generator API request received', {
      timestamp: new Date().toISOString(),
      userAgent: request.headers.get('user-agent')
    });
    
    // Parse request body
    const body = await request.json();
    const { content, platform, style, hashtags, customPrompt } = body;
    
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

    // Log request parameters
    logger.info('Processing caption generation request', {
      platform,
      style: style || 'casual',
      contentLength: content.length,
      hasCustomHashtags: !!hashtags?.length,
      hasCustomPrompt: !!customPrompt
    });
    
    // Generate AI-powered caption
    const caption = await generateAICaption(content, platform, style || 'casual', hashtags, customPrompt);
    
    const processingTime = Date.now() - startTime;
    
    logger.info('Social Media Caption Generator API request successful', {
      processingTimeMs: processingTime,
      captionLength: caption.caption.length,
      hashtagCount: caption.hashtags.length,
      platform,
      style: caption.style
    });
    
    return successResponse(caption);
  } catch (error) {
    const processingTime = Date.now() - startTime;
    
    logger.error('Social Media Caption Generator API error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      processingTimeMs: processingTime
    });
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return errors.serverError('AI service authentication failed');
      }
      if (error.message.includes('rate limit')) {
        return errors.serverError('AI service rate limit exceeded. Please try again later.');
      }
      if (error.message.includes('network') || error.message.includes('fetch')) {
        return errors.serverError('AI service temporarily unavailable. Please try again.');
      }
    }
    
    return errors.serverError('Failed to generate social media caption');
  }
}

/**
 * Generate AI-powered caption using MiniMax M2
 */
async function generateAICaption(
  content: string, 
  platform: string, 
  style: string,
  requestedHashtags?: string[],
  customPrompt?: string
) {
  const platformConfig = PLATFORM_CONFIGS[platform as keyof typeof PLATFORM_CONFIGS];
  
  // Create AI prompt for caption generation
  const prompt = createCaptionPrompt(content, platform, style, platformConfig, customPrompt);
  
  try {
    // Call MiniMax M2 API
    const aiResponse = await callMiniMaxAPI(prompt);
    
    // Parse AI response and extract caption components
    const parsedResponse = parseAIResponse(aiResponse, platform, platformConfig);
    
    // Generate hashtags (combine AI-generated and requested)
    const hashtags = generateOptimizedHashtags(
      parsedResponse.hashtags || [],
      requestedHashtags || [],
      content,
      platform,
      platformConfig.hashtagLimit
    );
    
    // Ensure caption meets platform requirements
    let finalCaption = parsedResponse.caption;
    if (finalCaption.length > platformConfig.characterLimit) {
      finalCaption = truncateCaption(finalCaption, platformConfig.characterLimit);
    }
    
    return {
      caption: finalCaption,
      platform,
      style,
      characterCount: finalCaption.length,
      characterLimit: platformConfig.characterLimit,
      hashtags,
      aiGenerated: true,
      metadata: {
        originalLength: parsedResponse.caption.length,
        truncated: finalCaption.length < parsedResponse.caption.length,
        aiHashtagCount: parsedResponse.hashtags?.length || 0,
        totalHashtagCount: hashtags.length
      }
    };
  } catch (error) {
    logger.error('AI caption generation failed, falling back to template-based generation', {
      error: error instanceof Error ? error.message : 'Unknown error',
      platform,
      style
    });
    
    // Fallback to template-based generation
    return generateFallbackCaption(content, platform, style, requestedHashtags, platformConfig);
  }
}

/**
 * Create optimized prompt for MiniMax M2
 */
function createCaptionPrompt(
  content: string,
  platform: string,
  style: string,
  platformConfig: any,
  customPrompt?: string
): string {
  const basePrompt = `You are an expert social media content creator. Generate an engaging ${style} caption for ${platform}.

Content to transform: "${content}"

Platform Requirements:
- Character limit: ${platformConfig.characterLimit}
- Tone: ${platformConfig.tone}
- Hashtag limit: ${platformConfig.hashtagLimit}

Style Guidelines for "${style}":
${getStyleGuidelines(style)}

Platform-Specific Requirements for ${platform}:
${getPlatformRequirements(platform)}

${customPrompt ? `Additional Instructions: ${customPrompt}` : ''}

Please respond with a JSON object containing:
{
  "caption": "your generated caption here",
  "hashtags": ["hashtag1", "hashtag2", "hashtag3"],
  "reasoning": "brief explanation of your approach"
}

Make the caption engaging, authentic, and optimized for ${platform}. Include relevant hashtags but don't exceed the limit.`;

  return basePrompt;
}

/**
 * Get style-specific guidelines
 */
function getStyleGuidelines(style: string): string {
  const guidelines = {
    professional: '- Use formal language and industry terminology\n- Focus on value proposition and expertise\n- Avoid excessive emojis or casual expressions',
    casual: '- Use conversational tone and relatable language\n- Include appropriate emojis and expressions\n- Make it feel personal and approachable',
    promotional: '- Create urgency and excitement\n- Highlight benefits and call-to-action\n- Use persuasive language and compelling offers',
    informative: '- Focus on educational value and insights\n- Use clear, factual language\n- Structure information logically'
  };
  
  return guidelines[style as keyof typeof guidelines] || guidelines.casual;
}

/**
 * Get platform-specific requirements
 */
function getPlatformRequirements(platform: string): string {
  const requirements = {
    instagram: '- Use line breaks for readability\n- Include relevant emojis\n- Optimize for visual content\n- Encourage engagement',
    twitter: '- Be concise and punchy\n- Use trending hashtags when relevant\n- Consider thread potential\n- Optimize for retweets',
    facebook: '- Encourage comments and shares\n- Use conversational tone\n- Include questions to drive engagement\n- Consider community aspect',
    linkedin: '- Maintain professional tone\n- Focus on industry insights\n- Use professional hashtags\n- Encourage professional networking'
  };
  
  return requirements[platform as keyof typeof requirements] || '';
}

/**
 * Call MiniMax M2 API
 */
async function callMiniMaxAPI(prompt: string): Promise<string> {
  const requestBody = {
    model: MINIMAX_MODEL,
    messages: [
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 1000,
    top_p: 0.9
  };

  logger.info('Calling MiniMax M2 API', {
    model: MINIMAX_MODEL,
    promptLength: prompt.length,
    temperature: requestBody.temperature
  });

  const response = await fetch(`${MINIMAX_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${MINIMAX_API_KEY}`,
      'HTTP-Referer': 'https://fastic-tools.com',
      'X-Title': 'Fastic Tools - Social Media Caption Generator'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    logger.error('MiniMax API request failed', {
      status: response.status,
      statusText: response.statusText,
      error: errorText
    });
    
    if (response.status === 401) {
      throw new Error('API key authentication failed');
    } else if (response.status === 429) {
      throw new Error('Rate limit exceeded');
    } else if (response.status >= 500) {
      throw new Error('AI service temporarily unavailable');
    } else {
      throw new Error(`AI API request failed: ${response.status}`);
    }
  }

  const data = await response.json();
  
  if (!data.choices || !data.choices[0] || !data.choices[0].message) {
    throw new Error('Invalid AI API response format');
  }

  logger.info('MiniMax API response received', {
    usage: data.usage,
    finishReason: data.choices[0].finish_reason
  });

  return data.choices[0].message.content;
}

/**
 * Parse AI response and extract components
 */
function parseAIResponse(aiResponse: string, platform: string, platformConfig: any) {
  try {
    // Try to parse as JSON first
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        caption: parsed.caption || aiResponse,
        hashtags: parsed.hashtags || [],
        reasoning: parsed.reasoning
      };
    }
  } catch (error) {
    logger.warn('Failed to parse AI response as JSON, using text extraction', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
  
  // Fallback: extract caption and hashtags from text
  const lines = aiResponse.split('\n').filter(line => line.trim());
  const caption = lines.find(line => !line.startsWith('#') && line.length > 10) || aiResponse;
  const hashtags = aiResponse.match(/#\w+/g)?.map(tag => tag.substring(1)) || [];
  
  return {
    caption: caption.trim(),
    hashtags: hashtags.slice(0, platformConfig.hashtagLimit),
    reasoning: 'Extracted from text response'
  };
}

/**
 * Generate optimized hashtags
 */
function generateOptimizedHashtags(
  aiHashtags: string[],
  requestedHashtags: string[],
  content: string,
  platform: string,
  limit: number
): string[] {
  const allHashtags = new Set<string>();
  
  // Add requested hashtags first (highest priority)
  requestedHashtags.forEach(tag => {
    if (tag && tag.trim()) {
      allHashtags.add(tag.replace('#', '').toLowerCase());
    }
  });
  
  // Add AI-generated hashtags
  aiHashtags.forEach(tag => {
    if (tag && tag.trim() && allHashtags.size < limit) {
      allHashtags.add(tag.replace('#', '').toLowerCase());
    }
  });
  
  // Add platform-specific popular hashtags if we have room
  if (allHashtags.size < limit) {
    const popularHashtags = getPlatformPopularHashtags(platform);
    popularHashtags.forEach(tag => {
      if (allHashtags.size < limit && !allHashtags.has(tag)) {
        allHashtags.add(tag);
      }
    });
  }
  
  return Array.from(allHashtags).slice(0, limit);
}

/**
 * Get platform-specific popular hashtags
 */
function getPlatformPopularHashtags(platform: string): string[] {
  const popularHashtags: Record<string, string[]> = {
    instagram: ['instagood', 'photooftheday', 'love', 'fashion', 'beautiful', 'happy', 'cute', 'follow'],
    twitter: ['trending', 'news', 'follow', 'twittertrends', 'viral', 'breaking'],
    facebook: ['facebook', 'share', 'community', 'friends', 'family'],
    linkedin: ['career', 'business', 'networking', 'professional', 'leadership', 'innovation']
  };
  
  return popularHashtags[platform] || [];
}

/**
 * Truncate caption to fit character limit
 */
function truncateCaption(caption: string, limit: number): string {
  if (caption.length <= limit) return caption;
  
  // Try to truncate at sentence boundary
  const sentences = caption.split(/[.!?]+/);
  let truncated = '';
  
  for (const sentence of sentences) {
    const potential = truncated + sentence + '.';
    if (potential.length <= limit - 3) {
      truncated = potential;
    } else {
      break;
    }
  }
  
  // If no complete sentences fit, truncate at word boundary
  if (!truncated) {
    const words = caption.split(' ');
    truncated = '';
    
    for (const word of words) {
      const potential = truncated + (truncated ? ' ' : '') + word;
      if (potential.length <= limit - 3) {
        truncated = potential;
      } else {
        break;
      }
    }
  }
  
  return truncated + '...';
}

/**
 * Fallback caption generation when AI fails
 */
function generateFallbackCaption(
  content: string,
  platform: string,
  style: string,
  requestedHashtags: string[] = [],
  platformConfig: any
) {
  logger.info('Using fallback caption generation', { platform, style });
  
  // Extract keywords for hashtag generation
  const keywords = extractKeywords(content);
  const hashtags = generateOptimizedHashtags([], requestedHashtags, content, platform, platformConfig.hashtagLimit);
  
  // Generate basic caption based on style
  let caption = formatContentByStyle(content, style, platform === 'twitter');
  
  // Ensure caption fits character limit
  if (caption.length > platformConfig.characterLimit) {
    caption = truncateCaption(caption, platformConfig.characterLimit);
  }
  
  return {
    caption,
    platform,
    style,
    characterCount: caption.length,
    characterLimit: platformConfig.characterLimit,
    hashtags,
    aiGenerated: false,
    metadata: {
      fallbackUsed: true,
      reason: 'AI generation failed'
    }
  };
}

/**
 * Extract keywords from content (fallback method)
 */
function extractKeywords(content: string): string[] {
  const commonWords = ['the', 'and', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were'];
  const words = content.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.includes(word));
  
  const wordFrequency: Record<string, number> = {};
  words.forEach(word => {
    wordFrequency[word] = (wordFrequency[word] || 0) + 1;
  });
  
  return Object.entries(wordFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);
}

/**
 * Format content based on style (fallback method)
 */
function formatContentByStyle(content: string, style: string, shortened = false): string {
  const processedContent = shortened && content.length > 100 
    ? content.substring(0, 97) + '...' 
    : content;
  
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