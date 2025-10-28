import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isValidNumber, isInRange } from '../utils/validation';
import { logger } from '../utils/logger';

/**
 * Lorem Ipsum Generator API endpoint
 * Generates lorem ipsum placeholder text based on specified parameters
 */
export async function POST(request: NextRequest) {
  try {
    logger.info('Lorem Ipsum Generator API request received');
    
    // Parse request body
    const body = await request.json();
    const { paragraphs = 3, wordsPerParagraph = 50, includeHtml = false } = body;
    
    // Validate inputs
    if (!isValidNumber(paragraphs) || !isInRange(paragraphs, 1, 50)) {
      logger.warn('Lorem Ipsum Generator API validation failed: invalid paragraphs count');
      return errors.validationError('Paragraphs must be a number between 1 and 50', { field: 'paragraphs' });
    }
    
    if (!isValidNumber(wordsPerParagraph) || !isInRange(wordsPerParagraph, 10, 200)) {
      logger.warn('Lorem Ipsum Generator API validation failed: invalid words per paragraph count');
      return errors.validationError('Words per paragraph must be a number between 10 and 200', { field: 'wordsPerParagraph' });
    }
    
    // Generate lorem ipsum text
    const loremIpsum = generateLoremIpsum(paragraphs, wordsPerParagraph, includeHtml);
    
    logger.info('Lorem Ipsum Generator API request successful');
    return successResponse({
      text: loremIpsum,
      stats: {
        paragraphs,
        wordsPerParagraph,
        totalWords: paragraphs * wordsPerParagraph,
        includesHtml: includeHtml
      }
    });
  } catch (error) {
    logger.error('Lorem Ipsum Generator API error', error);
    return errors.serverError('Failed to generate lorem ipsum text');
  }
}

/**
 * Generate lorem ipsum text
 */
function generateLoremIpsum(paragraphs: number, wordsPerParagraph: number, includeHtml: boolean): string {
  // Dictionary of lorem ipsum words
  const loremWords = [
    'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
    'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
    'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation',
    'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo', 'consequat',
    'duis', 'aute', 'irure', 'dolor', 'in', 'reprehenderit', 'voluptate', 'velit',
    'esse', 'cillum', 'dolore', 'eu', 'fugiat', 'nulla', 'pariatur', 'excepteur',
    'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'in', 'culpa',
    'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum',
    'at', 'vero', 'eos', 'et', 'accusamus', 'officiis', 'debitis', 'aut',
    'rerum', 'necessitatibus', 'saepe', 'eveniet', 'voluptates', 'repudiandae',
    'molestiae', 'recusandae', 'itaque', 'earum', 'rerum', 'hic', 'tenetur',
    'sapiente', 'delectus', 'aut', 'reiciendis', 'voluptatibus', 'maiores',
    'alias', 'consequatur', 'perferendis', 'doloribus', 'asperiores', 'repellat'
  ];
  
  // Generate paragraphs
  const result: string[] = [];
  
  for (let i = 0; i < paragraphs; i++) {
    const paragraph = generateParagraph(loremWords, wordsPerParagraph, i === 0);
    
    if (includeHtml) {
      result.push(`<p>${paragraph}</p>`);
    } else {
      result.push(paragraph);
    }
  }
  
  return result.join(includeHtml ? '' : '\n\n');
}

/**
 * Generate a single paragraph
 */
function generateParagraph(words: string[], wordCount: number, isFirst: boolean): string {
  const result: string[] = [];
  
  // First paragraph traditionally starts with "Lorem ipsum dolor sit amet"
  if (isFirst) {
    result.push('Lorem ipsum dolor sit amet');
    wordCount -= 5;
  }
  
  // Add remaining words
  for (let i = 0; i < wordCount; i++) {
    const word = getRandomWord(words);
    
    // Capitalize first word of paragraph if not the first paragraph
    if (i === 0 && !isFirst) {
      result.push(capitalizeFirstLetter(word));
    } else {
      result.push(word);
    }
    
    // Add commas randomly (about 1 in 10 words, but not for the last word)
    if (i < wordCount - 1 && getRandomInt(0, 10) === 0) {
      result[result.length - 1] += ',';
    }
  }
  
  // Add period at the end
  result[result.length - 1] += '.';
  
  return result.join(' ');
}

/**
 * Get a random word from the dictionary
 */
function getRandomWord(words: string[]): string {
  return words[getRandomInt(0, words.length - 1)];
}

/**
 * Get a random integer between min and max (inclusive)
 */
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Capitalize the first letter of a string
 */
function capitalizeFirstLetter(string: string): string {
  return string.charAt(0).toUpperCase() + string.slice(1);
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
