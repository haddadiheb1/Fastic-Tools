/**
 * Secure Environment Configuration Utility
 * Centralizes all environment variable management with validation
 */

interface Config {
  // Database
  database: {
    host: string;
    port: number;
    user: string;
    password: string;
    name: string;
    connectionLimit: number;
  };
  
  // Security
  security: {
    jwtSecret: string;
    encryptionKey: string;
    sessionSecret: string;
  };
  
  // API Keys
  apiKeys: {
    recaptchaSiteKey: string;
    recaptchaSecretKey: string;
    openaiApiKey?: string;
    minimaxApiKey?: string;
  };
  
  // Application
  app: {
    nodeEnv: string;
    appUrl: string;
    allowedOrigins: string[];
    port: number;
  };
  
  // Rate Limiting
  rateLimit: {
    windowMs: number;
    maxRequests: number;
    aiMaxRequests: number;
    enabled: boolean;
  };
  
  // Security Features
  features: {
    enableCors: boolean;
    enableCsp: boolean;
    logLevel: string;
  };
}

/**
 * Validates that required environment variables are present
 */
function validateRequiredEnvVars(): void {
  const required = [
    'DB_HOST',
    'DB_USER', 
    'DB_PASSWORD',
    'DB_NAME',
    'JWT_SECRET',
    'ENCRYPTION_KEY',
    'SESSION_SECRET',
    'RECAPTCHA_SITE_KEY',
    'RECAPTCHA_SECRET_KEY'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing);
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

/**
 * Validates security key lengths
 */
function validateSecurityKeys(): void {
  const keys = {
    JWT_SECRET: process.env.JWT_SECRET,
    ENCRYPTION_KEY: process.env.ENCRYPTION_KEY,
    SESSION_SECRET: process.env.SESSION_SECRET
  };
  
  Object.entries(keys).forEach(([name, value]) => {
    if (value && value.length < 32) {
      console.warn(`⚠️ ${name} should be at least 32 characters long for security`);
    }
  });
}

/**
 * Parses comma-separated origins
 */
function parseAllowedOrigins(origins?: string): string[] {
  if (!origins) return ['http://localhost:3000', 'http://localhost:3001'];
  return origins.split(',').map(origin => origin.trim());
}

/**
 * Creates and validates the application configuration
 */
function createConfig(): Config {
  // Validate environment in production
  if (process.env.NODE_ENV === 'production') {
    validateRequiredEnvVars();
  }
  
  validateSecurityKeys();
  
  return {
    database: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || '',
      password: process.env.DB_PASSWORD || '',
      name: process.env.DB_NAME || 'fastic_tools',
      connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10')
    },
    
    security: {
      jwtSecret: process.env.JWT_SECRET || '',
      encryptionKey: process.env.ENCRYPTION_KEY || '',
      sessionSecret: process.env.SESSION_SECRET || ''
    },
    
    apiKeys: {
      recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY || '',
      recaptchaSecretKey: process.env.RECAPTCHA_SECRET_KEY || '',
      openaiApiKey: process.env.OPENAI_API_KEY,
      minimaxApiKey: process.env.MINIMAX_API_KEY
    },
    
    app: {
      nodeEnv: process.env.NODE_ENV || 'development',
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001',
      allowedOrigins: parseAllowedOrigins(process.env.ALLOWED_ORIGINS),
      port: parseInt(process.env.PORT || '3001')
    },
    
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
      aiMaxRequests: parseInt(process.env.RATE_LIMIT_AI_MAX_REQUESTS || '10'),
      enabled: process.env.ENABLE_RATE_LIMITING !== 'false'
    },
    
    features: {
      enableCors: process.env.ENABLE_CORS !== 'false',
      enableCsp: process.env.ENABLE_CSP !== 'false',
      logLevel: process.env.LOG_LEVEL || 'info'
    }
  };
}

// Export singleton config instance
export const config = createConfig();

/**
 * Utility to check if we're in development mode
 */
export const isDevelopment = config.app.nodeEnv === 'development';

/**
 * Utility to check if we're in production mode
 */
export const isProduction = config.app.nodeEnv === 'production';

/**
 * Utility to get API key safely
 */
export function getApiKey(keyName: keyof typeof config.apiKeys): string | undefined {
  const key = config.apiKeys[keyName];
  if (!key && isProduction) {
    console.error(`❌ ${keyName} is required in production but not configured`);
  }
  return key;
}

/**
 * Utility to mask sensitive values for logging
 */
export function maskSensitiveValue(value: string): string {
  if (!value || value.length < 8) return '***';
  return value.substring(0, 4) + '***' + value.substring(value.length - 4);
}

/**
 * Log configuration status (without exposing secrets)
 */
export function logConfigStatus(): void {
  console.log('🔧 Configuration Status:');
  console.log(`   Environment: ${config.app.nodeEnv}`);
  console.log(`   App URL: ${config.app.appUrl}`);
  console.log(`   Database: ${config.database.host}:${config.database.port}/${config.database.name}`);
  console.log(`   Rate Limiting: ${config.rateLimit.enabled ? 'Enabled' : 'Disabled'}`);
  console.log(`   CORS: ${config.features.enableCors ? 'Enabled' : 'Disabled'}`);
  console.log(`   CSP: ${config.features.enableCsp ? 'Enabled' : 'Disabled'}`);
  
  // Log API key status (masked)
  console.log('🔑 API Keys Status:');
  console.log(`   reCAPTCHA Site: ${config.apiKeys.recaptchaSiteKey ? maskSensitiveValue(config.apiKeys.recaptchaSiteKey) : 'Not configured'}`);
  console.log(`   reCAPTCHA Secret: ${config.apiKeys.recaptchaSecretKey ? 'Configured' : 'Not configured'}`);
  console.log(`   OpenAI: ${config.apiKeys.openaiApiKey ? 'Configured' : 'Not configured'}`);
  console.log(`   MiniMax: ${config.apiKeys.minimaxApiKey ? 'Configured' : 'Not configured'}`);
}