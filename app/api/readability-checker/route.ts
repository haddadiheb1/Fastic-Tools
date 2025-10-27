import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isNonEmptyString } from '../utils/validation';
import { logger } from '../utils/logger';

/**
 * Readability Checker API endpoint
 * Analyzes text for readability metrics
 */
export async function POST(request: NextRequest) {
  try {
    logger.info('Readability Checker API request received');
    
    // Parse request body
    const body = await request.json();
    const { text } = body;
    
    // Validate input
    if (!isNonEmptyString(text)) {
      logger.warn('Readability Checker API validation failed: missing text');
      return errors.validationError('Text is required', { field: 'text' });
    }
    
    // Calculate readability metrics
    const metrics = calculateReadabilityMetrics(text);
    
    logger.info('Readability Checker API request successful');
    return successResponse(metrics);
  } catch (error) {
    logger.error('Readability Checker API error', error);
    return errors.serverError('Failed to analyze text readability');
  }
}

/**
 * Calculate readability metrics for the given text
 */
function calculateReadabilityMetrics(text: string) {
  // Count words, sentences, and syllables
  const wordCount = countWords(text);
  const sentenceCount = countSentences(text);
  const syllableCount = countSyllables(text);
  const complexWordCount = countComplexWords(text);
  
  // Calculate average words per sentence
  const avgWordsPerSentence = wordCount / Math.max(sentenceCount, 1);
  
  // Calculate Flesch Reading Ease score
  // Formula: 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
  const fleschReadingEase = Math.round(
    206.835 - 1.015 * avgWordsPerSentence - 84.6 * (syllableCount / Math.max(wordCount, 1))
  );
  
  // Calculate Flesch-Kincaid Grade Level
  // Formula: 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59
  const fleschKincaidGrade = Math.round(
    (0.39 * avgWordsPerSentence + 11.8 * (syllableCount / Math.max(wordCount, 1)) - 15.59) * 10
  ) / 10;
  
  // Calculate Gunning Fog Index
  // Formula: 0.4 * ((words / sentences) + 100 * (complex words / words))
  const gunningFogIndex = Math.round(
    (0.4 * (avgWordsPerSentence + 100 * (complexWordCount / Math.max(wordCount, 1)))) * 10
  ) / 10;
  
  // Generate improvement suggestions
  const suggestions = generateSuggestions(
    fleschReadingEase,
    fleschKincaidGrade,
    avgWordsPerSentence,
    complexWordCount / Math.max(wordCount, 1)
  );
  
  return {
    statistics: {
      wordCount,
      sentenceCount,
      syllableCount,
      complexWordCount,
      avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10
    },
    scores: {
      fleschReadingEase: Math.max(0, Math.min(100, fleschReadingEase)),
      fleschKincaidGrade,
      gunningFogIndex
    },
    readabilityLevel: getReadabilityLevel(fleschReadingEase),
    suggestions
  };
}

/**
 * Count words in text
 */
function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Count sentences in text
 */
function countSentences(text: string): number {
  // Simple sentence counting based on punctuation
  return text.split(/[.!?]+/).filter(Boolean).length;
}

/**
 * Count syllables in text
 */
function countSyllables(text: string): number {
  // This is a simplified syllable counter
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  let count = 0;
  
  for (const word of words) {
    // Count vowel groups as syllables
    const syllables = word.replace(/(?:[^laeiouy]|ed|[^laeiouy]e)$/, '')
      .replace(/^y/, '')
      .match(/[aeiouy]{1,2}/g);
    
    // Add syllables found or at least 1 if none found
    count += syllables ? syllables.length : 1;
  }
  
  return count;
}

/**
 * Count complex words (words with 3+ syllables)
 */
function countComplexWords(text: string): number {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  let count = 0;
  
  for (const word of words) {
    // Skip common non-complex words ending in -es and -ed
    if (/(?:es|ed)$/.test(word)) {
      continue;
    }
    
    // Count vowel groups as syllables
    const syllables = word.replace(/(?:[^laeiouy]|ed|[^laeiouy]e)$/, '')
      .replace(/^y/, '')
      .match(/[aeiouy]{1,2}/g);
    
    // Count as complex if 3+ syllables
    if (syllables && syllables.length >= 3) {
      count++;
    }
  }
  
  return count;
}

/**
 * Get readability level based on Flesch Reading Ease score
 */
function getReadabilityLevel(score: number): string {
  if (score >= 90) return 'Very Easy';
  if (score >= 80) return 'Easy';
  if (score >= 70) return 'Fairly Easy';
  if (score >= 60) return 'Standard';
  if (score >= 50) return 'Fairly Difficult';
  if (score >= 30) return 'Difficult';
  return 'Very Difficult';
}

/**
 * Generate improvement suggestions based on readability metrics
 */
function generateSuggestions(
  fleschScore: number,
  gradeLevel: number,
  avgWordsPerSentence: number,
  complexWordRatio: number
): string[] {
  const suggestions: string[] = [];
  
  if (fleschScore < 60) {
    suggestions.push('Consider simplifying your language for better readability.');
  }
  
  if (gradeLevel > 10) {
    suggestions.push('Your text may be too complex for general audiences. Try using simpler words.');
  }
  
  if (avgWordsPerSentence > 20) {
    suggestions.push('Your sentences are quite long. Try breaking them into shorter sentences.');
  }
  
  if (complexWordRatio > 0.2) {
    suggestions.push('You\'re using many complex words. Replace some with simpler alternatives.');
  }
  
  if (suggestions.length === 0) {
    suggestions.push('Your text has good readability. No major improvements needed.');
  }
  
  return suggestions;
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