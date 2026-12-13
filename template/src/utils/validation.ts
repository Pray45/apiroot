// Validation utilities - use these anywhere you need to validate data
// All functions return { valid: boolean, message?: string } for consistency
import type {
  PasswordValidationOptions,
  RequiredValidationResult,
  ValidationResult,
} from '../types/index.js';

// Check if email format is valid
export const isValidEmail = (email: unknown): boolean => {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

// Validate password strength - customizable rules
export const validatePassword = (
  password: unknown,
  options: PasswordValidationOptions = {}
): ValidationResult => {
  const {
    minLength = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumbers = true,
    requireSpecialChars = false,
  } = options;

  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' };
  }

  if (password.length < minLength) {
    return { valid: false, message: `Password must be at least ${minLength} characters long` };
  }

  if (requireUppercase && !/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }

  if (requireLowercase && !/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }

  if (requireNumbers && !/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }

  if (requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one special character' };
  }

  return { valid: true, message: 'Password is valid' };
};

// Check if required fields are present
export const validateRequired = (
  data: unknown,
  requiredFields: string[]
): RequiredValidationResult => {
  if (!data || typeof data !== 'object') {
    return { valid: false, missing: requiredFields };
  }

  const record = data as Record<string, unknown>;
  const missing = requiredFields.filter((field) => {
    const value = record[field];
    return (
      value === undefined ||
      value === null ||
      value === '' ||
      (typeof value === 'string' && value.trim() === '')
    );
  });

  return {
    valid: missing.length === 0,
    missing,
  };
};

// Validate string length
export const validateLength = (
  value: unknown,
  min?: number,
  max?: number
): ValidationResult => {
  if (typeof value !== 'string') {
    return { valid: false, message: 'Value must be a string' };
  }

  const length = value.trim().length;

  if (min !== undefined && length < min) {
    return { valid: false, message: `Must be at least ${min} characters` };
  }

  if (max !== undefined && length > max) {
    return { valid: false, message: `Must be no more than ${max} characters` };
  }

  return { valid: true };
};

// Validate number range
export const validateNumber = (
  value: unknown,
  min?: number,
  max?: number
): ValidationResult => {
  const num = Number(value);

  if (Number.isNaN(num)) {
    return { valid: false, message: 'Must be a valid number' };
  }

  if (min !== undefined && num < min) {
    return { valid: false, message: `Must be at least ${min}` };
  }

  if (max !== undefined && num > max) {
    return { valid: false, message: `Must be no more than ${max}` };
  }

  return { valid: true };
};

// Validate URL format
export const isValidUrl = (url: unknown): boolean => {
  if (!url || typeof url !== 'string') return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Validate phone number (basic - adjust regex for your needs)
export const isValidPhone = (phone: unknown): boolean => {
  if (!phone || typeof phone !== 'string') return false;
  const phoneRegex = /^[\d\s\-+()]+$/;
  const digitsOnly = phone.replace(/\D/g, '');
  return phoneRegex.test(phone) && digitsOnly.length >= 10 && digitsOnly.length <= 15;
};

// Validate date format
export const isValidDate = (dateString: unknown): boolean => {
  if (!dateString || typeof dateString !== 'string') return false;
  const date = new Date(dateString);
  return date instanceof Date && !Number.isNaN(date.getTime());
};

// Validate enum/choice value
export const isValidEnum = (value: unknown, allowedValues: unknown[]): boolean => {
  if (!Array.isArray(allowedValues)) return false;
  return allowedValues.includes(value);
};

// Validate array
export const isValidArray = (
  value: unknown,
  minLength?: number,
  maxLength?: number
): ValidationResult => {
  if (!Array.isArray(value)) {
    return { valid: false, message: 'Must be an array' };
  }

  if (minLength !== undefined && value.length < minLength) {
    return { valid: false, message: `Must have at least ${minLength} items` };
  }

  if (maxLength !== undefined && value.length > maxLength) {
    return { valid: false, message: `Must have no more than ${maxLength} items` };
  }

  return { valid: true };
};

// Validate object structure
export const isValidObject = (value: unknown): value is Record<string, unknown> => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};

// Validate boolean
export const isValidBoolean = (value: unknown): boolean => {
  return (
    typeof value === 'boolean' ||
    value === 'true' ||
    value === 'false' ||
    value === 1 ||
    value === 0
  );
};

// Sanitize string - remove dangerous characters
export const sanitizeString = <T>(input: T): T => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '') as T;
};

// Validate alphanumeric
export const isAlphanumeric = (value: unknown, allowSpaces = false): boolean => {
  if (typeof value !== 'string') return false;
  const regex = allowSpaces ? /^[a-zA-Z0-9\s]+$/ : /^[a-zA-Z0-9]+$/;
  return regex.test(value);
};

// Validate UUID format
export const isValidUUID = (uuid: unknown): boolean => {
  if (!uuid || typeof uuid !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

// Validate MongoDB ObjectId
export const isValidObjectId = (id: unknown): boolean => {
  if (!id || typeof id !== 'string') return false;
  return /^[0-9a-fA-F]{24}$/.test(id);
};
