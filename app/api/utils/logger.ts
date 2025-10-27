/**
 * Simple logger utility for API endpoints
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: unknown;
}

/**
 * Logger utility for consistent logging across API endpoints
 */
export const logger = {
  info: (message: string, data?: unknown) => log('info', message, data),
  warn: (message: string, data?: unknown) => log('warn', message, data),
  error: (message: string, data?: unknown) => log('error', message, data),
  debug: (message: string, data?: unknown) => {
    if (process.env.NODE_ENV !== 'production') {
      log('debug', message, data);
    }
  }
};

/**
 * Internal log function
 */
function log(level: LogLevel, message: string, data?: unknown): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    data
  };

  // In production, you might want to send logs to a service like Sentry, LogRocket, etc.
  // For now, we'll just console log
  const logFn = level === 'error' 
    ? console.error 
    : level === 'warn' 
      ? console.warn 
      : console.log;

  logFn(`[${entry.timestamp}] [${level.toUpperCase()}] ${message}`, data ? data : '');
}