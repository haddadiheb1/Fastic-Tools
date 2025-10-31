import { NextRequest, NextResponse } from 'next/server';
import { logger } from './logger';

interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

// In-memory store (use Redis in production)
const store: RateLimitStore = {};

// Default configurations for different endpoints
export const RATE_LIMIT_CONFIGS = {
  // Strict limits for resource-intensive operations
  AI_ENDPOINTS: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10, // 10 requests per minute
    message: 'Too many AI requests. Please wait before trying again.'
  },
  
  // Moderate limits for URL shortener
  URL_SHORTENER: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 20, // 20 requests per minute
    message: 'Too many URL shortening requests. Please wait before trying again.'
  },
  
  // Strict limits for contact form
  CONTACT_FORM: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 3, // 3 requests per 15 minutes
    message: 'Too many contact form submissions. Please wait before trying again.'
  },
  
  // General API limits
  GENERAL_API: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100, // 100 requests per minute
    message: 'Too many requests. Please slow down.'
  },
  
  // Very strict limits for authentication attempts
  AUTH_ATTEMPTS: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 attempts per 15 minutes
    message: 'Too many authentication attempts. Please wait before trying again.'
  }
};

/**
 * Get client identifier for rate limiting
 */
function getClientId(request: NextRequest): string {
  // Try to get real IP from headers (for production with proxies)
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }
  
  // Fallback to unknown if no IP found
  return 'unknown';
}

/**
 * Clean expired entries from store
 */
function cleanExpiredEntries(): void {
  const now = Date.now();
  Object.keys(store).forEach(key => {
    if (store[key].resetTime <= now) {
      delete store[key];
    }
  });
}

/**
 * Rate limiter middleware
 */
export function createRateLimiter(config: RateLimitConfig) {
  return async (request: NextRequest): Promise<NextResponse | null> => {
    try {
      // Clean expired entries periodically
      if (Math.random() < 0.01) { // 1% chance to clean
        cleanExpiredEntries();
      }
      
      const clientId = getClientId(request);
      const key = `${clientId}:${request.nextUrl.pathname}`;
      const now = Date.now();
      
      // Get or create rate limit entry
      let entry = store[key];
      if (!entry || entry.resetTime <= now) {
        entry = {
          count: 0,
          resetTime: now + config.windowMs
        };
        store[key] = entry;
      }
      
      // Increment counter
      entry.count++;
      
      // Check if limit exceeded
      if (entry.count > config.maxRequests) {
        const resetIn = Math.ceil((entry.resetTime - now) / 1000);
        
        logger.warn('Rate limit exceeded', {
          clientId,
          path: request.nextUrl.pathname,
          count: entry.count,
          limit: config.maxRequests,
          resetIn
        });
        
        return NextResponse.json(
          {
            success: false,
            error: {
              message: config.message || 'Too many requests',
              code: 'RATE_LIMIT_EXCEEDED',
              retryAfter: resetIn
            }
          },
          {
            status: 429,
            headers: {
              'Retry-After': resetIn.toString(),
              'X-RateLimit-Limit': config.maxRequests.toString(),
              'X-RateLimit-Remaining': '0',
              'X-RateLimit-Reset': entry.resetTime.toString()
            }
          }
        );
      }
      
      // Add rate limit headers to successful requests
      const remaining = Math.max(0, config.maxRequests - entry.count);
      
      // Return null to continue processing, but store headers for later use
      (request as any).rateLimitHeaders = {
        'X-RateLimit-Limit': config.maxRequests.toString(),
        'X-RateLimit-Remaining': remaining.toString(),
        'X-RateLimit-Reset': entry.resetTime.toString()
      };
      
      return null; // Continue processing
      
    } catch (error) {
      logger.error('Rate limiter error', error);
      return null; // Continue processing on error
    }
  };
}

/**
 * Apply rate limit headers to response
 */
export function applyRateLimitHeaders(request: NextRequest, response: NextResponse): NextResponse {
  const headers = (request as any).rateLimitHeaders;
  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value as string);
    });
  }
  return response;
}

/**
 * Specific rate limiters for different endpoints
 */
export const rateLimiters = {
  aiEndpoints: createRateLimiter(RATE_LIMIT_CONFIGS.AI_ENDPOINTS),
  urlShortener: createRateLimiter(RATE_LIMIT_CONFIGS.URL_SHORTENER),
  contactForm: createRateLimiter(RATE_LIMIT_CONFIGS.CONTACT_FORM),
  generalApi: createRateLimiter(RATE_LIMIT_CONFIGS.GENERAL_API),
  authAttempts: createRateLimiter(RATE_LIMIT_CONFIGS.AUTH_ATTEMPTS)
};