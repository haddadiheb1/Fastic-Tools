import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isValidUrl } from '../utils/validation';
import { logger } from '../utils/logger';

/**
 * Broken Link Checker API endpoint
 * Checks multiple URLs for their status
 */
export async function POST(request: NextRequest) {
  try {
    logger.info('Broken Link Checker API request received');
    
    // Parse request body
    const body = await request.json();
    const { urls } = body;
    
    // Validate URLs array
    if (!Array.isArray(urls) || urls.length === 0) {
      logger.warn('Broken Link Checker API validation failed: invalid URLs array');
      return errors.validationError('URLs array is required', { field: 'urls' });
    }
    
    if (urls.length > 100) {
      logger.warn('Broken Link Checker API validation failed: too many URLs');
      return errors.validationError('Maximum 100 URLs allowed per request', { field: 'urls' });
    }
    
    // Validate each URL
    for (const url of urls) {
      if (typeof url !== 'string' || !url.trim()) {
        logger.warn('Broken Link Checker API validation failed: invalid URL in array');
        return errors.validationError('All URLs must be valid strings', { field: 'urls' });
      }
    }
    
    // Check all URLs
    const results = await checkMultipleUrls(urls);
    
    logger.info('Broken Link Checker API request successful');
    return successResponse({ results });
  } catch (error) {
    logger.error('Broken Link Checker API error', error);
    return errors.serverError('Failed to check URLs');
  }
}

/**
 * Check multiple URLs for their status
 */
async function checkMultipleUrls(urls: string[]) {
  const results = [];
  
  for (const url of urls) {
    try {
      // Ensure URL has protocol
      let formattedUrl = url.trim();
      if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
        formattedUrl = "https://" + formattedUrl;
      }
      
      // Validate the formatted URL
      if (!isValidUrl(formattedUrl)) {
        results.push({
          url: formattedUrl,
          status: null,
          statusText: "Invalid URL",
          isValid: false,
          errorMessage: "Invalid URL format",
          checked: true
        });
        continue;
      }
      
      // In a real implementation, we would make actual HTTP requests
      // For demonstration purposes, we'll simulate responses
      const result = await simulateUrlCheck(formattedUrl);
      results.push(result);
      
    } catch (error) {
      results.push({
        url: url,
        status: null,
        statusText: "Error",
        isValid: false,
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        checked: true
      });
    }
  }
  
  return results;
}

/**
 * Simulate URL checking (in a real implementation, this would make actual HTTP requests)
 */
async function simulateUrlCheck(url: string) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 800));
  
  // Generate random but realistic status codes
  const randomStatuses = [200, 200, 200, 200, 200, 301, 302, 404, 500, 503];
  const randomStatus = randomStatuses[Math.floor(Math.random() * randomStatuses.length)];
  
  let statusText = "";
  let isValid = false;
  
  switch (randomStatus) {
    case 200:
      statusText = "OK";
      isValid = true;
      break;
    case 301:
      statusText = "Moved Permanently";
      isValid = true;
      break;
    case 302:
      statusText = "Found (Redirect)";
      isValid = true;
      break;
    case 404:
      statusText = "Not Found";
      isValid = false;
      break;
    case 500:
      statusText = "Internal Server Error";
      isValid = false;
      break;
    case 503:
      statusText = "Service Unavailable";
      isValid = false;
      break;
    default:
      statusText = "Unknown";
      isValid = false;
  }
  
  return {
    url: url,
    status: randomStatus,
    statusText,
    isValid,
    checked: true
  };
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