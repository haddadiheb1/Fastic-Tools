import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isNonEmptyString } from '../utils/validation';
import { logger } from '../utils/logger';

/**
 * Title & Description Checker API endpoint
 * Analyzes meta titles and descriptions for SEO optimization
 */
export async function POST(request: NextRequest) {
  try {
    logger.info('Title & Description Checker API request received');
    
    // Parse request body
    const body = await request.json();
    const { title, description, keywords } = body;
    
    // Validate inputs
    if (!isNonEmptyString(title)) {
      logger.warn('Title & Description Checker API validation failed: missing title');
      return errors.validationError('Title is required', { field: 'title' });
    }
    
    if (!isNonEmptyString(description)) {
      logger.warn('Title & Description Checker API validation failed: missing description');
      return errors.validationError('Description is required', { field: 'description' });
    }
    
    // Analyze title and description
    const analysis = analyzeMetaTags(title, description, keywords);
    
    logger.info('Title & Description Checker API request successful');
    return successResponse(analysis);
  } catch (error) {
    logger.error('Title & Description Checker API error', error);
    return errors.serverError('Failed to analyze title and description');
  }
}

/**
 * Analyze meta title and description for SEO optimization
 */
function analyzeMetaTags(title: string, description: string, keywords?: string[]) {
  // Title analysis
  const titleLength = title.length;
  const titleWords = title.split(/\s+/).filter(Boolean);
  const titleWordCount = titleWords.length;
  
  // Description analysis
  const descriptionLength = description.length;
  const descriptionWords = description.split(/\s+/).filter(Boolean);
  const descriptionWordCount = descriptionWords.length;
  
  // Keyword analysis
  const keywordAnalysis = keywords && keywords.length > 0 
    ? analyzeKeywords(title, description, keywords) 
    : null;
  
  // Generate suggestions
  const suggestions = generateSuggestions(
    titleLength, 
    descriptionLength, 
    keywordAnalysis
  );
  
  // Calculate scores
  const titleScore = calculateTitleScore(titleLength, keywordAnalysis);
  const descriptionScore = calculateDescriptionScore(descriptionLength, keywordAnalysis);
  const overallScore = Math.round((titleScore + descriptionScore) / 2);
  
  return {
    title: {
      text: title,
      length: titleLength,
      wordCount: titleWordCount,
      isTooShort: titleLength < 30,
      isTooLong: titleLength > 60,
      isOptimalLength: titleLength >= 30 && titleLength <= 60,
      score: titleScore
    },
    description: {
      text: description,
      length: descriptionLength,
      wordCount: descriptionWordCount,
      isTooShort: descriptionLength < 70,
      isTooLong: descriptionLength > 160,
      isOptimalLength: descriptionLength >= 70 && descriptionLength <= 160,
      score: descriptionScore
    },
    keywords: keywordAnalysis,
    suggestions,
    overallScore,
    rating: getRating(overallScore)
  };
}

/**
 * Analyze keyword usage in title and description
 */
function analyzeKeywords(title: string, description: string, keywords: string[]) {
  const results = keywords.map(keyword => {
    const lowerKeyword = keyword.toLowerCase();
    const lowerTitle = title.toLowerCase();
    const lowerDescription = description.toLowerCase();
    
    const inTitle = lowerTitle.includes(lowerKeyword);
    const inDescription = lowerDescription.includes(lowerKeyword);
    
    // Check if keyword is at the beginning
    const titleStartsWithKeyword = lowerTitle.startsWith(lowerKeyword) || 
      lowerTitle.startsWith(`the ${lowerKeyword}`) || 
      lowerTitle.startsWith(`a ${lowerKeyword}`);
    
    const descriptionStartsWithKeyword = lowerDescription.startsWith(lowerKeyword) || 
      lowerDescription.startsWith(`the ${lowerKeyword}`) || 
      lowerDescription.startsWith(`a ${lowerKeyword}`);
    
    return {
      keyword,
      inTitle,
      inDescription,
      titleStartsWithKeyword,
      descriptionStartsWithKeyword,
      optimal: inTitle && inDescription
    };
  });
  
  return {
    keywords: results,
    keywordsInTitle: results.filter(k => k.inTitle).length,
    keywordsInDescription: results.filter(k => k.inDescription).length,
    keywordsAtTitleStart: results.filter(k => k.titleStartsWithKeyword).length,
    keywordsAtDescriptionStart: results.filter(k => k.descriptionStartsWithKeyword).length,
    optimalKeywordUsage: results.filter(k => k.optimal).length
  };
}

/**
 * Generate suggestions for improvement
 */
function generateSuggestions(
  titleLength: number, 
  descriptionLength: number, 
  keywordAnalysis: any
): string[] {
  const suggestions = [];
  
  // Title suggestions
  if (titleLength < 30) {
    suggestions.push('Title is too short. Aim for 30-60 characters for optimal display in search results.');
  } else if (titleLength > 60) {
    suggestions.push('Title is too long and may be truncated in search results. Keep it under 60 characters.');
  }
  
  // Description suggestions
  if (descriptionLength < 70) {
    suggestions.push('Description is too short. Aim for 70-160 characters for optimal display in search results.');
  } else if (descriptionLength > 160) {
    suggestions.push('Description is too long and may be truncated in search results. Keep it under 160 characters.');
  }
  
  // Keyword suggestions
  if (keywordAnalysis) {
    const missingTitleKeywords = keywordAnalysis.keywords
      .filter((k: any) => !k.inTitle)
      .map((k: any) => k.keyword);
    
    const missingDescKeywords = keywordAnalysis.keywords
      .filter((k: any) => !k.inDescription)
      .map((k: any) => k.keyword);
    
    if (missingTitleKeywords.length > 0) {
      suggestions.push(`Consider adding these keywords to your title: ${missingTitleKeywords.join(', ')}`);
    }
    
    if (missingDescKeywords.length > 0) {
      suggestions.push(`Consider adding these keywords to your description: ${missingDescKeywords.join(', ')}`);
    }
    
    if (keywordAnalysis.keywordsAtTitleStart === 0) {
      suggestions.push('Try placing a primary keyword at the beginning of your title for better SEO.');
    }
  }
  
  return suggestions;
}

/**
 * Calculate title score
 */
function calculateTitleScore(titleLength: number, keywordAnalysis: any): number {
  let score = 0;
  
  // Length score (optimal is 30-60 characters)
  if (titleLength >= 30 && titleLength <= 60) {
    score += 50;
  } else if (titleLength > 20 && titleLength < 70) {
    score += 30;
  } else {
    score += 10;
  }
  
  // Keyword usage score
  if (keywordAnalysis) {
    // Keywords in title (up to 30 points)
    const keywordRatio = keywordAnalysis.keywordsInTitle / keywordAnalysis.keywords.length;
    score += Math.min(30, Math.round(keywordRatio * 30));
    
    // Keywords at beginning of title (up to 20 points)
    if (keywordAnalysis.keywordsAtTitleStart > 0) {
      score += 20;
    }
  } else {
    // If no keywords provided, give average score
    score += 25;
  }
  
  return Math.min(100, score);
}

/**
 * Calculate description score
 */
function calculateDescriptionScore(descriptionLength: number, keywordAnalysis: any): number {
  let score = 0;
  
  // Length score (optimal is 70-160 characters)
  if (descriptionLength >= 70 && descriptionLength <= 160) {
    score += 50;
  } else if (descriptionLength > 50 && descriptionLength < 180) {
    score += 30;
  } else {
    score += 10;
  }
  
  // Keyword usage score
  if (keywordAnalysis) {
    // Keywords in description (up to 30 points)
    const keywordRatio = keywordAnalysis.keywordsInDescription / keywordAnalysis.keywords.length;
    score += Math.min(30, Math.round(keywordRatio * 30));
    
    // Keywords at beginning of description (up to 20 points)
    if (keywordAnalysis.keywordsAtDescriptionStart > 0) {
      score += 20;
    }
  } else {
    // If no keywords provided, give average score
    score += 25;
  }
  
  return Math.min(100, score);
}

/**
 * Get rating based on score
 */
function getRating(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Very Good';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  if (score >= 20) return 'Poor';
  return 'Very Poor';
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