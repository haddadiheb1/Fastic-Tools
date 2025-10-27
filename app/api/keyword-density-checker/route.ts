import { NextRequest, NextResponse } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errorResponse } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';

export async function POST(request: NextRequest) {
  try {
    logger.info('Keyword Density Checker API called');
    
    // Parse request body
    const body = await request.json();
    const { content, targetKeywords } = body;
    
    // Validate inputs
    if (!isNonEmptyString(content)) {
      return errorResponse('Invalid content provided', 400);
    }
    
    // Analyze keyword density
    const analysis = analyzeKeywordDensity(content, targetKeywords);
    
    logger.info('Keyword density analysis completed successfully');
    return successResponse({
      analysis
    });
    
  } catch (error) {
    logger.error(`Error in Keyword Density Checker API: ${error}`);
    return errorResponse('Failed to analyze keyword density', 500);
  }
}

function analyzeKeywordDensity(content: string, targetKeywords?: string[]) {
  // Clean and normalize content
  const cleanContent = content.toLowerCase().replace(/[^\w\s]/g, '');
  const words = cleanContent.split(/\s+/).filter(word => word.length > 0);
  const totalWords = words.length;
  
  // Get word frequency
  const wordFrequency = getWordFrequency(words);
  
  // Calculate keyword density
  const keywordDensity = calculateKeywordDensity(wordFrequency, totalWords);
  
  // Sort keywords by density (descending)
  const sortedKeywords = Object.entries(keywordDensity)
    .sort((a, b) => b[1].density - a[1].density)
    .reduce((obj, [key, value]) => {
      obj[key] = value;
      return obj;
    }, {} as Record<string, { count: number, density: number }>);
  
  // Get top keywords (top 10)
  const topKeywords = Object.entries(sortedKeywords)
    .slice(0, 10)
    .reduce((obj, [key, value]) => {
      obj[key] = value;
      return obj;
    }, {} as Record<string, { count: number, density: number }>);
  
  // Analyze target keywords if provided
  let targetKeywordAnalysis = {};
  if (targetKeywords && targetKeywords.length > 0) {
    targetKeywordAnalysis = analyzeTargetKeywords(targetKeywords, cleanContent, totalWords);
  }
  
  // Generate suggestions
  const suggestions = generateSuggestions(sortedKeywords, targetKeywords, totalWords);
  
  return {
    totalWords,
    topKeywords,
    targetKeywordAnalysis,
    suggestions
  };
}

function getWordFrequency(words: string[]) {
  const frequency: Record<string, number> = {};
  
  // Count single words
  words.forEach(word => {
    if (word.length < 2) return; // Skip single-character words
    
    if (frequency[word]) {
      frequency[word]++;
    } else {
      frequency[word] = 1;
    }
  });
  
  // Count phrases (2-3 word phrases)
  for (let i = 0; i < words.length - 1; i++) {
    // 2-word phrases
    const phrase2 = `${words[i]} ${words[i + 1]}`;
    if (frequency[phrase2]) {
      frequency[phrase2]++;
    } else {
      frequency[phrase2] = 1;
    }
    
    // 3-word phrases
    if (i < words.length - 2) {
      const phrase3 = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
      if (frequency[phrase3]) {
        frequency[phrase3]++;
      } else {
        frequency[phrase3] = 1;
      }
    }
  }
  
  return frequency;
}

function calculateKeywordDensity(wordFrequency: Record<string, number>, totalWords: number) {
  const density: Record<string, { count: number, density: number }> = {};
  
  Object.entries(wordFrequency).forEach(([word, count]) => {
    // Calculate density as percentage
    const wordCount = word.split(' ').length;
    const adjustedTotalWords = totalWords - (wordCount - 1); // Adjust for phrases
    const keywordDensity = (count * 100) / adjustedTotalWords;
    
    density[word] = {
      count,
      density: parseFloat(keywordDensity.toFixed(2))
    };
  });
  
  return density;
}

function analyzeTargetKeywords(targetKeywords: string[], content: string, totalWords: number) {
  const analysis: Record<string, { count: number, density: number, status: string }> = {};
  
  targetKeywords.forEach(keyword => {
    const cleanKeyword = keyword.toLowerCase().trim();
    const regex = new RegExp(`\\b${cleanKeyword}\\b`, 'gi');
    const matches = content.match(regex);
    const count = matches ? matches.length : 0;
    const density = parseFloat(((count * 100) / totalWords).toFixed(2));
    
    let status = 'optimal';
    if (density < 0.5) {
      status = 'low';
    } else if (density > 3) {
      status = 'high';
    }
    
    analysis[cleanKeyword] = {
      count,
      density,
      status
    };
  });
  
  return analysis;
}

function generateSuggestions(
  keywordDensity: Record<string, { count: number, density: number }>,
  targetKeywords?: string[],
  totalWords?: number
) {
  const suggestions: string[] = [];
  
  // Check for keyword stuffing
  const highDensityKeywords = Object.entries(keywordDensity)
    .filter(([_, data]) => data.density > 3)
    .map(([keyword, _]) => keyword);
  
  if (highDensityKeywords.length > 0) {
    suggestions.push(`Potential keyword stuffing detected for: ${highDensityKeywords.join(', ')}. Consider reducing usage.`);
  }
  
  // Check target keywords
  if (targetKeywords && targetKeywords.length > 0) {
    const missingKeywords = targetKeywords.filter(keyword => {
      const cleanKeyword = keyword.toLowerCase().trim();
      return !keywordDensity[cleanKeyword] || keywordDensity[cleanKeyword].density < 0.5;
    });
    
    if (missingKeywords.length > 0) {
      suggestions.push(`Consider increasing usage of these target keywords: ${missingKeywords.join(', ')}.`);
    }
  }
  
  // Content length suggestion
  if (totalWords && totalWords < 300) {
    suggestions.push('Content is quite short. Consider adding more content for better keyword optimization.');
  }
  
  // Keyword variety suggestion
  const uniqueKeywords = Object.keys(keywordDensity).length;
  if (totalWords && uniqueKeywords / totalWords < 0.2) {
    suggestions.push('Content has low keyword variety. Consider using more diverse vocabulary.');
  }
  
  if (suggestions.length === 0) {
    suggestions.push('Keyword density appears to be well-balanced. No immediate issues detected.');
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