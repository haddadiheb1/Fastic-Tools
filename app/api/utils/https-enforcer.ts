/**
 * HTTPS Enforcement and Security Middleware
 * Ensures secure connections and implements security best practices
 */

import { NextRequest, NextResponse } from 'next/server';
import { config, isProduction } from './config';

/**
 * HTTPS Enforcement Configuration
 */
const HTTPS_CONFIG = {
  // Force HTTPS in production
  enforceHttps: isProduction,
  
  // HSTS (HTTP Strict Transport Security) settings
  hsts: {
    maxAge: 31536000, // 1 year in seconds
    includeSubDomains: true,
    preload: true
  },
  
  // Redirect configuration
  redirectToHttps: true,
  httpsPort: 443,
  
  // Security headers
  securityHeaders: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin'
  }
};

/**
 * Checks if the request is using HTTPS
 */
export function isHttpsRequest(request: NextRequest): boolean {
  // Check protocol
  if (request.nextUrl.protocol === 'https:') {
    return true;
  }
  
  // Check forwarded protocol headers (for reverse proxies)
  const forwardedProto = request.headers.get('x-forwarded-proto');
  if (forwardedProto === 'https') {
    return true;
  }
  
  // Check if behind a secure proxy
  const forwardedSsl = request.headers.get('x-forwarded-ssl');
  if (forwardedSsl === 'on') {
    return true;
  }
  
  return false;
}

/**
 * Creates HTTPS redirect URL
 */
export function createHttpsUrl(request: NextRequest): string {
  const url = request.nextUrl.clone();
  url.protocol = 'https:';
  
  // Use standard HTTPS port unless custom port is specified
  if (url.port === '80' || url.port === '3000' || url.port === '3001') {
    url.port = HTTPS_CONFIG.httpsPort.toString();
  }
  
  return url.toString();
}

/**
 * Generates HSTS header value
 */
export function generateHstsHeader(): string {
  const { maxAge, includeSubDomains, preload } = HTTPS_CONFIG.hsts;
  
  let hstsValue = `max-age=${maxAge}`;
  
  if (includeSubDomains) {
    hstsValue += '; includeSubDomains';
  }
  
  if (preload) {
    hstsValue += '; preload';
  }
  
  return hstsValue;
}

/**
 * Applies security headers to response
 */
export function applySecurityHeaders(response: NextResponse): NextResponse {
  // Apply standard security headers
  Object.entries(HTTPS_CONFIG.securityHeaders).forEach(([header, value]) => {
    response.headers.set(header, value);
  });
  
  // Add HSTS header for HTTPS requests
  if (isProduction) {
    response.headers.set('Strict-Transport-Security', generateHstsHeader());
  }
  
  // Add security timestamp
  response.headers.set('X-Security-Timestamp', new Date().toISOString());
  
  return response;
}

/**
 * Main HTTPS enforcement middleware
 */
export function enforceHttps(request: NextRequest): NextResponse | null {
  // Skip enforcement in development unless explicitly enabled
  if (!HTTPS_CONFIG.enforceHttps && !isProduction) {
    return null;
  }
  
  // Check if request is already HTTPS
  if (isHttpsRequest(request)) {
    return null; // Continue with HTTPS request
  }
  
  // Redirect HTTP to HTTPS
  if (HTTPS_CONFIG.redirectToHttps) {
    const httpsUrl = createHttpsUrl(request);
    
    console.log(`🔒 Redirecting HTTP to HTTPS: ${request.url} → ${httpsUrl}`);
    
    const response = NextResponse.redirect(httpsUrl, 301); // Permanent redirect
    
    // Add security headers even to redirects
    applySecurityHeaders(response);
    
    return response;
  }
  
  return null;
}

/**
 * Validates SSL/TLS configuration
 */
export function validateSslConfig(): {
  isValid: boolean;
  warnings: string[];
  recommendations: string[];
} {
  const warnings: string[] = [];
  const recommendations: string[] = [];
  
  // Check environment
  if (!isProduction && HTTPS_CONFIG.enforceHttps) {
    warnings.push('HTTPS enforcement is enabled in development mode');
  }
  
  if (isProduction && !HTTPS_CONFIG.enforceHttps) {
    warnings.push('HTTPS enforcement is disabled in production mode');
    recommendations.push('Enable HTTPS enforcement for production');
  }
  
  // Check HSTS configuration
  if (HTTPS_CONFIG.hsts.maxAge < 86400) {
    warnings.push('HSTS max-age is less than 24 hours');
    recommendations.push('Set HSTS max-age to at least 1 year (31536000 seconds)');
  }
  
  // Check security headers
  const criticalHeaders: (keyof typeof HTTPS_CONFIG.securityHeaders)[] = ['X-Content-Type-Options', 'X-Frame-Options', 'X-XSS-Protection'];
  criticalHeaders.forEach(header => {
    if (!HTTPS_CONFIG.securityHeaders[header]) {
      warnings.push(`Missing critical security header: ${header}`);
    }
  });
  
  return {
    isValid: warnings.length === 0,
    warnings,
    recommendations
  };
}

/**
 * Security middleware for API routes
 */
export function createSecurityMiddleware() {
  return (request: NextRequest) => {
    // Enforce HTTPS
    const httpsResponse = enforceHttps(request);
    if (httpsResponse) {
      return httpsResponse;
    }
    
    // Create response with security headers
    const response = NextResponse.next();
    return applySecurityHeaders(response);
  };
}

/**
 * Log SSL/TLS configuration status
 */
export function logSslStatus(): void {
  const validation = validateSslConfig();
  
  console.log('🔒 SSL/TLS Configuration:');
  console.log(`   HTTPS Enforcement: ${HTTPS_CONFIG.enforceHttps ? 'Enabled' : 'Disabled'}`);
  console.log(`   HSTS Max-Age: ${HTTPS_CONFIG.hsts.maxAge} seconds`);
  console.log(`   Include Subdomains: ${HTTPS_CONFIG.hsts.includeSubDomains}`);
  console.log(`   HSTS Preload: ${HTTPS_CONFIG.hsts.preload}`);
  
  if (validation.warnings.length > 0) {
    console.warn('⚠️ SSL/TLS Warnings:');
    validation.warnings.forEach(warning => console.warn(`   - ${warning}`));
  }
  
  if (validation.recommendations.length > 0) {
    console.log('💡 SSL/TLS Recommendations:');
    validation.recommendations.forEach(rec => console.log(`   - ${rec}`));
  }
}

/**
 * Certificate validation utilities
 */
export const CertificateUtils = {
  /**
   * Check if certificate is about to expire (within 30 days)
   */
  checkCertificateExpiry: (certExpiryDate: Date): boolean => {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return certExpiryDate < thirtyDaysFromNow;
  },
  
  /**
   * Validate certificate chain
   */
  validateCertificateChain: (certChain: string[]): boolean => {
    // Basic validation - in production, use proper certificate validation
    return certChain.length > 0 && certChain.every(cert => cert.includes('BEGIN CERTIFICATE'));
  },
  
  /**
   * Get certificate information from request
   */
  getCertificateInfo: (request: NextRequest) => {
    return {
      protocol: request.nextUrl.protocol,
      isSecure: isHttpsRequest(request),
      forwardedProto: request.headers.get('x-forwarded-proto'),
      sslOffloaded: request.headers.get('x-forwarded-ssl') === 'on'
    };
  }
};