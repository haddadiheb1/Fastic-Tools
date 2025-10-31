import { NextRequest, NextResponse } from 'next/server';
import { rateLimiters } from './app/api/utils/rate-limiter';
import { enforceHttps, applySecurityHeaders } from './app/api/utils/https-enforcer';
import { config as appConfig } from './app/api/utils/config';

/**
 * Security middleware for Next.js
 * Implements CORS, CSP, rate limiting, and other security measures
 */

// Allowed origins for CORS (update for production)
const ALLOWED_ORIGINS = appConfig?.app?.allowedOrigins || [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://yourdomain.com', // Replace with your actual domain
  'https://www.yourdomain.com' // Replace with your actual domain
];

// Content Security Policy
const CSP_DIRECTIVES = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'unsafe-inline'", // Required for Next.js
    "'unsafe-eval'", // Required for Next.js dev mode
    'https://www.google.com',
    'https://www.gstatic.com',
    'https://www.googletagmanager.com',
    'https://pagead2.googlesyndication.com'
  ],
  'style-src': [
    "'self'",
    "'unsafe-inline'", // Required for styled-components and CSS-in-JS
    'https://fonts.googleapis.com'
  ],
  'font-src': [
    "'self'",
    'https://fonts.gstatic.com'
  ],
  'img-src': [
    "'self'",
    'data:',
    'https:',
    'http:'
  ],
  'connect-src': [
    "'self'",
    'https://www.google.com',
    'https://openrouter.ai',
    'https://api.openai.com'
  ],
  'frame-src': [
    "'self'",
    'https://www.google.com'
  ],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
  'upgrade-insecure-requests': []
};

function buildCSP(): string {
  return Object.entries(CSP_DIRECTIVES)
    .map(([directive, sources]) => {
      if (sources.length === 0) {
        return directive;
      }
      return `${directive} ${sources.join(' ')}`;
    })
    .join('; ');
}

/**
 * Applies comprehensive security headers
 */
function applyAllSecurityHeaders(response: NextResponse): NextResponse {
  // Apply HTTPS security headers
  applySecurityHeaders(response);
  
  // Apply CSP if enabled
  if (appConfig.features.enableCsp) {
    response.headers.set('Content-Security-Policy', buildCSP());
  }
  
  // Additional security headers
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('X-Download-Options', 'noopen');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');
  
  return response;
}

/**
 * Handles CORS based on allowed origins
 */
function handleCors(request: NextRequest, response: NextResponse): NextResponse {
  if (!appConfig.features.enableCors) {
    return response;
  }
  
  const origin = request.headers.get('origin');
  
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    response.headers.set('Access-Control-Max-Age', '86400');
  }
  
  return response;
}

/**
 * Apply rate limiting based on route
 */
async function applyRateLimit(request: NextRequest): Promise<NextResponse | null> {
  if (appConfig?.rateLimit?.enabled === false) {
    return null;
  }
  
  const pathname = request.nextUrl.pathname;
  
  // AI endpoints (resource intensive)
  if (pathname.includes('/headline-analyzer') || 
      pathname.includes('/schema-markup-generator') ||
      pathname.includes('/email-subject-line-tester')) {
    return await rateLimiters.aiEndpoints(request);
  }
  
  // URL shortener
  if (pathname.includes('/url-shortener')) {
    return await rateLimiters.urlShortener(request);
  }
  
  // Contact form
  if (pathname.includes('/contact')) {
    return await rateLimiters.contactForm(request);
  }
  
  // General API rate limiting
  if (pathname.startsWith('/api/')) {
    return await rateLimiters.generalApi(request);
  }
  
  return null;
}

/**
 * Main middleware function
 */
export async function proxy(request: NextRequest) {
  // 1. HTTPS Enforcement (highest priority)
  const httpsResponse = enforceHttps(request);
  if (httpsResponse) {
    return httpsResponse;
  }
  
  // 2. Handle preflight OPTIONS requests
  if (request.method === 'OPTIONS') {
    const response = new NextResponse(null, { status: 200 });
    return handleCors(request, applyAllSecurityHeaders(response));
  }
  
  // 3. Apply rate limiting
  const rateLimitResponse = await applyRateLimit(request);
  if (rateLimitResponse) {
    return applyAllSecurityHeaders(rateLimitResponse);
  }
  
  // 4. Continue with request and apply security headers
  const response = NextResponse.next();
  
  // Apply CORS and security headers
  return applyAllSecurityHeaders(handleCors(request, response));
}

/**
 * Configure which routes the middleware should run on
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};