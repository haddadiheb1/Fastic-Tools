import { NextRequest, NextResponse } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';

export async function POST(request: NextRequest) {
  try {
    logger.info('Headline Analyzer API called');
    
    // Parse request body
    const body = await request.json();
    const { headline } = body;
    
    // Validate inputs
    if (!isNonEmptyString(headline)) {
      return errorResponse('Invalid headline provided', 400);
    }
    
    // Analyze headline
    const analysis = analyzeHeadline(headline);
    
    logger.info('Headline analysis completed successfully');
    return successResponse({
      headline,
      analysis
    });
    
  } catch (error) {
    logger.error(`Error in Headline Analyzer API: ${error}`);
    return errorResponse('Failed to analyze headline', 500);
  }
}

function analyzeHeadline(headline: string) {
  // Word count
  const words = headline.trim().split(/\s+/);
  const wordCount = words.length;
  
  // Character count
  const characterCount = headline.length;
  
  // Emotional words
  const emotionalWords = countEmotionalWords(headline);
  
  // Power words
  const powerWords = countPowerWords(headline);
  
  // Common words
  const commonWords = countCommonWords(headline);
  
  // Headline type
  const headlineType = determineHeadlineType(headline);
  
  // Calculate scores
  const lengthScore = calculateLengthScore(characterCount);
  const wordBalanceScore = calculateWordBalanceScore(wordCount);
  const emotionScore = calculateEmotionScore(emotionalWords, wordCount);
  const powerScore = calculatePowerScore(powerWords, wordCount);
  const uncommonScore = calculateUncommonScore(commonWords, wordCount);
  
  // Overall score (weighted average)
  const overallScore = Math.round(
    (lengthScore * 0.2) +
    (wordBalanceScore * 0.15) +
    (emotionScore * 0.25) +
    (powerScore * 0.25) +
    (uncommonScore * 0.15)
  );
  
  // Improvement suggestions
  const suggestions = generateSuggestions({
    wordCount,
    characterCount,
    emotionalWords,
    powerWords,
    commonWords,
    lengthScore,
    emotionScore,
    powerScore
  });
  
  return {
    metrics: {
      wordCount,
      characterCount,
      emotionalWords,
      powerWords,
      commonWords,
      headlineType
    },
    scores: {
      lengthScore,
      wordBalanceScore,
      emotionScore,
      powerScore,
      uncommonScore,
      overallScore
    },
    suggestions
  };
}

function countEmotionalWords(headline: string) {
  const emotionalWordsList = [
    'amazing', 'awesome', 'beautiful', 'brilliant', 'devastating', 
    'exciting', 'fantastic', 'horrible', 'incredible', 'love', 
    'hate', 'stunning', 'surprising', 'terrific', 'wonderful'
  ];
  
  const lowerHeadline = headline.toLowerCase();
  const words = lowerHeadline.split(/\W+/);
  
  return words.filter(word => emotionalWordsList.includes(word)).length;
}

function countPowerWords(headline: string) {
  const powerWordsList = [
    'instantly', 'secret', 'free', 'proven', 'guaranteed',
    'exclusive', 'easy', 'discover', 'ultimate', 'essential',
    'powerful', 'remarkable', 'revolutionary', 'extraordinary', 'breakthrough'
  ];
  
  const lowerHeadline = headline.toLowerCase();
  const words = lowerHeadline.split(/\W+/);
  
  return words.filter(word => powerWordsList.includes(word)).length;
}

function countCommonWords(headline: string) {
  const commonWordsList = [
    'the', 'a', 'an', 'and', 'or', 'but', 'if', 'because', 'as', 'what',
    'when', 'where', 'how', 'which', 'who', 'whom', 'whose', 'that', 'this'
  ];
  
  const lowerHeadline = headline.toLowerCase();
  const words = lowerHeadline.split(/\W+/);
  
  return words.filter(word => commonWordsList.includes(word)).length;
}

function determineHeadlineType(headline: string) {
  const lowerHeadline = headline.toLowerCase();
  
  if (lowerHeadline.includes('how to') || lowerHeadline.includes('guide')) {
    return 'How-to';
  } else if (/^\d+/.test(headline) || /\d+\s+ways/.test(lowerHeadline) || /\d+\s+tips/.test(lowerHeadline)) {
    return 'List';
  } else if (lowerHeadline.includes('?')) {
    return 'Question';
  } else if (lowerHeadline.includes('why') || lowerHeadline.includes('what')) {
    return 'Curiosity';
  } else {
    return 'Statement';
  }
}

function calculateLengthScore(characterCount: number) {
  // Optimal headline length is between 40-60 characters
  if (characterCount >= 40 && characterCount <= 60) {
    return 100;
  } else if (characterCount > 60 && characterCount <= 80) {
    return 80;
  } else if (characterCount > 80 || (characterCount >= 30 && characterCount < 40)) {
    return 60;
  } else if (characterCount >= 20 && characterCount < 30) {
    return 40;
  } else {
    return 20;
  }
}

function calculateWordBalanceScore(wordCount: number) {
  // Optimal headline word count is between 6-9 words
  if (wordCount >= 6 && wordCount <= 9) {
    return 100;
  } else if (wordCount === 5 || wordCount === 10) {
    return 80;
  } else if (wordCount === 4 || wordCount === 11) {
    return 60;
  } else if (wordCount === 3 || wordCount === 12) {
    return 40;
  } else {
    return 20;
  }
}

function calculateEmotionScore(emotionalWords: number, wordCount: number) {
  const ratio = wordCount > 0 ? (emotionalWords / wordCount) : 0;
  
  // Optimal emotional word ratio is 0.1-0.3 (10-30%)
  if (ratio >= 0.1 && ratio <= 0.3) {
    return 100;
  } else if (ratio > 0.3 && ratio <= 0.4) {
    return 80;
  } else if (ratio > 0.4 || (ratio >= 0.05 && ratio < 0.1)) {
    return 60;
  } else if (ratio > 0 && ratio < 0.05) {
    return 40;
  } else {
    return 20;
  }
}

function calculatePowerScore(powerWords: number, wordCount: number) {
  const ratio = wordCount > 0 ? (powerWords / wordCount) : 0;
  
  // Optimal power word ratio is 0.1-0.3 (10-30%)
  if (ratio >= 0.1 && ratio <= 0.3) {
    return 100;
  } else if (ratio > 0.3 && ratio <= 0.4) {
    return 80;
  } else if (ratio > 0.4 || (ratio >= 0.05 && ratio < 0.1)) {
    return 60;
  } else if (ratio > 0 && ratio < 0.05) {
    return 40;
  } else {
    return 20;
  }
}

function calculateUncommonScore(commonWords: number, wordCount: number) {
  const ratio = wordCount > 0 ? (commonWords / wordCount) : 0;
  
  // Lower common word ratio is better (ideally below 30%)
  if (ratio <= 0.3) {
    return 100;
  } else if (ratio > 0.3 && ratio <= 0.4) {
    return 80;
  } else if (ratio > 0.4 && ratio <= 0.5) {
    return 60;
  } else if (ratio > 0.5 && ratio <= 0.6) {
    return 40;
  } else {
    return 20;
  }
}

function generateSuggestions(data: {
  wordCount: number;
  characterCount: number;
  emotionalWords: number;
  powerWords: number;
  commonWords: number;
  lengthScore: number;
  emotionScore: number;
  powerScore: number;
}) {
  const suggestions: string[] = [];
  
  if (data.wordCount < 5) {
    suggestions.push('Consider adding more words to your headline (aim for 6-9 words).');
  } else if (data.wordCount > 10) {
    suggestions.push('Your headline is quite long. Consider shortening it to 6-9 words for better engagement.');
  }
  
  if (data.characterCount < 30) {
    suggestions.push('Your headline is too short. Aim for 40-60 characters for optimal visibility.');
  } else if (data.characterCount > 70) {
    suggestions.push('Your headline exceeds the recommended length. Consider shortening it to 40-60 characters.');
  }
  
  if (data.emotionScore < 60) {
    suggestions.push('Add emotional words to create a stronger connection with readers.');
  }
  
  if (data.powerScore < 60) {
    suggestions.push('Include power words to make your headline more compelling and clickable.');
  }
  
  if (data.commonWords / data.wordCount > 0.5) {
    suggestions.push('Reduce common words and use more specific, descriptive language.');
  }
  
  if (suggestions.length === 0) {
    suggestions.push('Your headline looks good! It has a good balance of length, emotional appeal, and power words.');
  }
  
  return suggestions;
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