/**
 * Validation utilities for API requests
 */

/**
 * Validates if a string is not empty
 */
export const isNonEmptyString = (value: unknown): boolean => {
  return typeof value === 'string' && value.trim().length > 0;
};

/**
 * Validates if a value is a valid number
 */
export const isValidNumber = (value: unknown): boolean => {
  return typeof value === 'number' && !isNaN(value);
};

/**
 * Validates if a value is a valid URL
 */
export const isValidUrl = (value: unknown): boolean => {
  if (!isNonEmptyString(value)) return false;
  
  try {
    new URL(value as string);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validates if a value is a valid email
 */
export const isValidEmail = (value: unknown): boolean => {
  if (!isNonEmptyString(value)) return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value as string);
};

/**
 * Validates if a value is within a specified range
 */
export const isInRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};

/**
 * Validates if an array has at least one item
 */
export const isNonEmptyArray = (value: unknown): boolean => {
  return Array.isArray(value) && value.length > 0;
};

/**
 * Validates if a value is one of the allowed values
 */
export const isOneOf = <T>(value: unknown, allowedValues: T[]): boolean => {
  return allowedValues.includes(value as T);
};