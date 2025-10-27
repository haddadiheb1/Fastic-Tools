import { NextRequest } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';

export async function POST(request: NextRequest) {
  try {
    logger.info('Word Counter API called');
    
    // Parse request body
    const body = await request.json();
    const { text } = body;
    
    // Validate inputs
    if (!isNonEmptyString(text)) {
      return errorResponse('Text is required', 400);
    }
    
    // Count words and other metrics
    const counts = countTextMetrics(text);
    
    logger.info('Word counting completed successfully');
    return successResponse({ counts });
    
  } catch (error) {
    logger.error(`Error in Word Counter API: ${error}`);
    return errorResponse('Failed to count words', 500);
  }
}

function countTextMetrics(text: string) {
  // Clean text for accurate counting
  const cleanText = text.trim();
  
  // Count characters
  const characters = cleanText.length;
  
  // Count characters without spaces
  const charactersNoSpaces = cleanText.replace(/\s/g, '').length;
  
  // Count words
  const words = cleanText.split(/\s+/).filter(word => word.length > 0).length;
  
  // Count sentences
  const sentences = countSentences(cleanText);
  
  // Count paragraphs
  const paragraphs = countParagraphs(cleanText);
  
  // Count lines
  const lines = cleanText.split(/\r\n|\r|\n/).length;
  
  // Estimate reading time (average reading speed: 200 words per minute)
  const readingTimeMinutes = Math.ceil(words / 200);
  
  // Count syllables
  const syllables = countSyllables(cleanText);
  
  // Calculate reading level metrics
  const readingLevel = calculateReadingLevel(words, sentences, syllables);
  
  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    lines,
    readingTimeMinutes,
    syllables,
    readingLevel
  };
}

function countSentences(text: string): number {
  // Count sentences by looking for sentence terminators followed by spaces or end of string
  const sentenceMatches = text.match(/[.!?]+(?:\s|$)/g);
  return sentenceMatches ? sentenceMatches.length : 0;
}

function countParagraphs(text: string): number {
  // Count paragraphs by looking for double line breaks
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  return paragraphs.length || 1; // At least one paragraph
}

function countSyllables(text: string): number {
  // Simple syllable counting algorithm
  const words = text.toLowerCase().split(/\s+/);
  let syllableCount = 0;
  
  words.forEach(word => {
    // Remove non-alphabetic characters
    word = word.replace(/[^a-z]/g, '');
    
    if (!word) return;
    
    // Count vowel groups as syllables
    const syllables = word.match(/[aeiouy]{1,2}/g);
    
    if (!syllables) {
      syllableCount += 1;
      return;
    }
    
    let count = syllables.length;
    
    // Subtract syllables for common patterns
    if (word.match(/[^laeiouy]e$/)) {
      count--;
    }
    
    // Ensure at least one syllable per word
    syllableCount += Math.max(1, count);
  });
  
  return syllableCount;
}

function calculateReadingLevel(words: number, sentences: number, syllables: number) {
  // Prevent division by zero
  if (words === 0 || sentences === 0) {
    return {
      fleschReadingEase: 0,
      fleschKincaidGrade: 0,
      automatedReadabilityIndex: 0
    };
  }
  
  // Flesch Reading Ease
  const fleschReadingEase = Math.round(
    206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words))
  );
  
  // Flesch-Kincaid Grade Level
  const fleschKincaidGrade = Math.round(
    (0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59) * 10
  ) / 10;
  
  // Automated Readability Index
  const characters = words.toString().length;
  const automatedReadabilityIndex = Math.round(
    (4.71 * (characters / words) + 0.5 * (words / sentences) - 21.43) * 10
  ) / 10;
  
  return {
    fleschReadingEase,
    fleschKincaidGrade,
    automatedReadabilityIndex
  };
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