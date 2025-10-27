import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isNonEmptyString } from '../utils/validation';
import { logger } from '../utils/logger';

/**
 * SERP Preview API endpoint
 * Generates a search engine results page preview based on provided metadata
 */
export async function POST(request: NextRequest) {
  try {
    logger.info('SERP Preview API request received');
    
    // Parse request body
    const body = await request.json();
    const { title, description, url } = body;
    
    // Validate inputs
    if (!isNonEmptyString(title)) {
      logger.warn('SERP Preview API validation failed: missing title');
      return errors.validationError('Title is required', { field: 'title' });
    }
    
    if (!isNonEmptyString(description)) {
      logger.warn('SERP Preview API validation failed: missing description');
      return errors.validationError('Description is required', { field: 'description' });
    }
    
    if (!isNonEmptyString(url)) {
      logger.warn('SERP Preview API validation failed: missing URL');
      return errors.validationError('URL is required', { field: 'url' });
    }
    
    // Process the data
    const preview = {
      title: title.length > 60 ? `${title.substring(0, 57)}...` : title,
      description: description.length > 160 ? `${description.substring(0, 157)}...` : description,
      url: url,
      displayUrl: url.replace(/^https?:\/\/(www\.)?/, ''),
      titleLength: title.length,
      descriptionLength: description.length,
      isTitleOptimal: title.length <= 60 && title.length >= 30,
      isDescriptionOptimal: description.length <= 160 && description.length >= 70
    };
    
    logger.info('SERP Preview API request successful');
    return successResponse(preview);
  } catch (error) {
    logger.error('SERP Preview API error', error);
    return errors.serverError('Failed to generate SERP preview');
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