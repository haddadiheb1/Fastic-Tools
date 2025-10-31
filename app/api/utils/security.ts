import { NextRequest } from 'next/server';
import { logger } from './logger';

/**
 * Security utilities for input sanitization and validation
 */

// Dangerous patterns that should be blocked
const DANGEROUS_PATTERNS = [
  // SQL Injection patterns
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
  /(\b(OR|AND)\s+\d+\s*=\s*\d+)/gi,
  /('|(\\')|(;)|(--)|(\|)|(\*)|(%)|(\+)|(=))/g,
  
  // XSS patterns
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi,
  
  // Command injection patterns
  /(\||&|;|\$\(|\`)/g,
  
  // Path traversal patterns
  /\.\.\//g,
  /\.\.\\/g,
];

// Allowed HTML tags for rich text (very restrictive)
const ALLOWED_HTML_TAGS = ['b', 'i', 'em', 'strong', 'p', 'br'];

/**
 * Sanitize string input to prevent XSS and injection attacks
 */
export function sanitizeInput(input: string, options: {
  allowHtml?: boolean;
  maxLength?: number;
  stripDangerous?: boolean;
} = {}): string {
  if (typeof input !== 'string') {
    return '';
  }
  
  let sanitized = input;
  
  // Trim whitespace
  sanitized = sanitized.trim();
  
  // Apply length limit
  if (options.maxLength) {
    sanitized = sanitized.substring(0, options.maxLength);
  }
  
  // Strip or escape dangerous patterns
  if (options.stripDangerous !== false) {
    DANGEROUS_PATTERNS.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '');
    });
  }
  
  // Handle HTML
  if (!options.allowHtml) {
    // Escape HTML entities
    sanitized = sanitized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  } else {
    // Allow only specific HTML tags
    sanitized = sanitizeHtml(sanitized);
  }
  
  return sanitized;
}

/**
 * Sanitize HTML content (allow only safe tags)
 */
function sanitizeHtml(html: string): string {
  // Remove all HTML tags except allowed ones
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
  
  return html.replace(tagRegex, (match, tagName) => {
    if (ALLOWED_HTML_TAGS.includes(tagName.toLowerCase())) {
      // Keep allowed tags but strip attributes
      return `<${tagName.toLowerCase()}>`;
    }
    return ''; // Remove disallowed tags
  });
}

/**
 * Validate and sanitize URL input
 */
export function sanitizeUrl(url: string): string | null {
  try {
    const sanitized = sanitizeInput(url, { stripDangerous: true });
    const urlObj = new URL(sanitized);
    
    // Only allow HTTP and HTTPS protocols
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return null;
    }
    
    // Block localhost and private IPs in production
    if (process.env.NODE_ENV === 'production') {
      const hostname = urlObj.hostname.toLowerCase();
      if (
        hostname === 'localhost' ||
        hostname.startsWith('127.') ||
        hostname.startsWith('192.168.') ||
        hostname.startsWith('10.') ||
        hostname.match(/^172\.(1[6-9]|2[0-9]|3[0-1])\./)
      ) {
        return null;
      }
    }
    
    return urlObj.toString();
  } catch {
    return null;
  }
}

/**
 * Sanitize email input
 */
export function sanitizeEmail(email: string): string | null {
  const sanitized = sanitizeInput(email, { stripDangerous: true }).toLowerCase();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  if (emailRegex.test(sanitized) && sanitized.length <= 254) {
    return sanitized;
  }
  
  return null;
}

/**
 * Sanitize slug/identifier input
 */
export function sanitizeSlug(slug: string): string | null {
  const sanitized = sanitizeInput(slug, { stripDangerous: true });
  const slugRegex = /^[a-zA-Z0-9_-]{3,50}$/;
  
  if (slugRegex.test(sanitized)) {
    return sanitized;
  }
  
  return null;
}

/**
 * Detect potentially malicious input
 */
export function detectMaliciousInput(input: string): {
  isMalicious: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  
  DANGEROUS_PATTERNS.forEach((pattern, index) => {
    if (pattern.test(input)) {
      switch (index) {
        case 0:
        case 1:
        case 2:
          reasons.push('SQL injection attempt detected');
          break;
        case 3:
        case 4:
        case 5:
        case 6:
          reasons.push('XSS attempt detected');
          break;
        case 7:
          reasons.push('Command injection attempt detected');
          break;
        case 8:
        case 9:
          reasons.push('Path traversal attempt detected');
          break;
      }
    }
  });
  
  return {
    isMalicious: reasons.length > 0,
    reasons: [...new Set(reasons)] // Remove duplicates
  };
}

/**
 * Get client IP address safely
 */
export function getClientIp(request: NextRequest): string {
  // Try various headers that might contain the real IP
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return sanitizeInput(forwarded.split(',')[0].trim());
  }
  
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return sanitizeInput(realIp);
  }
  
  const cfConnectingIp = request.headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return sanitizeInput(cfConnectingIp);
  }
  
  return 'unknown';
}

/**
 * Validate request origin for CSRF protection
 */
export function validateOrigin(request: NextRequest, allowedOrigins: string[]): boolean {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  
  if (!origin && !referer) {
    return false; // Suspicious request without origin
  }
  
  const requestOrigin = origin || (referer ? new URL(referer).origin : '');
  
  return allowedOrigins.some(allowed => {
    if (allowed === '*') return true;
    if (allowed.startsWith('*.')) {
      const domain = allowed.substring(2);
      return requestOrigin.endsWith(domain);
    }
    return requestOrigin === allowed;
  });
}

/**
 * Security middleware for request validation
 */
export function validateRequest(request: NextRequest, options: {
  maxBodySize?: number;
  allowedOrigins?: string[];
  requireOrigin?: boolean;
} = {}) {
  const issues: string[] = [];
  
  // Check content length
  const contentLength = request.headers.get('content-length');
  if (contentLength && options.maxBodySize) {
    const size = parseInt(contentLength);
    if (size > options.maxBodySize) {
      issues.push(`Request body too large: ${size} bytes`);
    }
  }
  
  // Validate origin
  if (options.requireOrigin && options.allowedOrigins) {
    if (!validateOrigin(request, options.allowedOrigins)) {
      issues.push('Invalid or missing origin header');
    }
  }
  
  // Check for suspicious headers
  const userAgent = request.headers.get('user-agent');
  if (!userAgent || userAgent.length < 10) {
    issues.push('Suspicious or missing user agent');
  }
  
  // Log security issues
  if (issues.length > 0) {
    logger.warn('Request validation issues', {
      ip: getClientIp(request),
      path: request.nextUrl.pathname,
      issues,
      userAgent
    });
  }
  
  return {
    isValid: issues.length === 0,
    issues
  };
}

/**
 * SQL injection prevention for database queries
 */
export function validateSqlParams(params: any[]): boolean {
  return params.every(param => {
    if (typeof param === 'string') {
      const detection = detectMaliciousInput(param);
      if (detection.isMalicious) {
        logger.warn('SQL injection attempt blocked', {
          param,
          reasons: detection.reasons
        });
        return false;
      }
    }
    return true;
  });
}