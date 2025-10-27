import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isNonEmptyString } from '../utils/validation';
import { logger } from '../utils/logger';

/**
 * Email Subject Line Tester API endpoint
 * Analyzes email subject lines for effectiveness
 */
export async function POST(request: NextRequest) {
  try {
    logger.info('Email Subject Line Tester API request received');
    
    // Parse request body
    const body = await request.json();
    const { subject } = body;
    
    // Validate input
    if (!isNonEmptyString(subject)) {
      logger.warn('Email Subject Line Tester API validation failed: missing subject');
      return errors.validationError('Subject line is required', { field: 'subject' });
    }
    
    // Analyze subject line
    const analysis = analyzeSubjectLine(subject);
    
    logger.info('Email Subject Line Tester API request successful');
    return successResponse(analysis);
  } catch (error) {
    logger.error('Email Subject Line Tester API error', error);
    return errors.serverError('Failed to analyze email subject line');
  }
}

/**
 * Analyze email subject line for effectiveness
 */
function analyzeSubjectLine(subject: string) {
  // Calculate length metrics
  const length = subject.length;
  const wordCount = subject.split(/\s+/).filter(Boolean).length;
  
  // Check for spam trigger words
  const spamTriggerWords = [
    'free', 'guarantee', 'no risk', 'winner', 'cash', 'urgent', 'limited time',
    'act now', 'offer', 'click', 'apply now', 'instant', 'discount'
  ];
  
  const foundSpamWords = spamTriggerWords.filter(word => 
    subject.toLowerCase().includes(word.toLowerCase())
  );
  
  // Check for personalization
  const hasPersonalization = /\{\{.*?\}\}|%[A-Za-z0-9_]+%|\[name\]|\[first_name\]/i.test(subject);
  
  // Check for emoji usage
  const hasEmoji = /[\p{Emoji}]/u.test(subject);
  
  // Check for all caps
  const hasAllCaps = /[A-Z]{3,}/.test(subject);
  
  // Check for excessive punctuation
  const hasExcessivePunctuation = /[!?]{2,}|\.{2,}/.test(subject);
  
  // Calculate overall score
  let score = 0;
  
  // Length score (optimal is 40-60 characters)
  if (length >= 40 && length <= 60) {
    score += 25;
  } else if (length > 20 && length < 80) {
    score += 15;
  } else {
    score += 5;
  }
  
  // Word count score (optimal is 6-10 words)
  if (wordCount >= 6 && wordCount <= 10) {
    score += 20;
  } else if (wordCount > 3 && wordCount < 15) {
    score += 10;
  } else {
    score += 5;
  }
  
  // Spam word penalty
  score -= foundSpamWords.length * 5;
  
  // Personalization bonus
  if (hasPersonalization) {
    score += 10;
  }
  
  // Emoji bonus (small)
  if (hasEmoji) {
    score += 5;
  }
  
  // All caps penalty
  if (hasAllCaps) {
    score -= 10;
  }
  
  // Excessive punctuation penalty
  if (hasExcessivePunctuation) {
    score -= 10;
  }
  
  // Ensure score is between 0-100
  score = Math.max(0, Math.min(100, score));
  
  // Generate suggestions
  const suggestions = [];
  
  if (length < 20) {
    suggestions.push('Subject line is too short. Consider adding more descriptive content.');
  } else if (length > 70) {
    suggestions.push('Subject line is too long. It may get cut off in email clients.');
  }
  
  if (wordCount < 4) {
    suggestions.push('Use more words to make your subject line more descriptive.');
  } else if (wordCount > 12) {
    suggestions.push('Consider using fewer words for a more concise subject line.');
  }
  
  if (foundSpamWords.length > 0) {
    suggestions.push(`Avoid spam trigger words: ${foundSpamWords.join(', ')}`);
  }
  
  if (!hasPersonalization) {
    suggestions.push('Consider adding personalization to increase open rates.');
  }
  
  if (hasAllCaps) {
    suggestions.push('Avoid using ALL CAPS as it appears like shouting and may trigger spam filters.');
  }
  
  if (hasExcessivePunctuation) {
    suggestions.push('Reduce excessive punctuation to avoid triggering spam filters.');
  }
  
  return {
    subject,
    metrics: {
      length,
      wordCount,
      hasPersonalization,
      hasEmoji,
      spamTriggerWords: foundSpamWords,
      hasAllCaps,
      hasExcessivePunctuation
    },
    score,
    rating: getRating(score),
    suggestions
  };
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