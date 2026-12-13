export interface TokenPayload {
  userId: string;
  email: string;
}

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

export interface RequiredValidationResult {
  valid: boolean;
  missing: string[];
}

export interface PasswordValidationOptions {
  minLength?: number;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireNumbers?: boolean;
  requireSpecialChars?: boolean;
}

export type FieldType = 'string' | 'number' | 'boolean' | 'array' | 'object';

export interface FieldRule {
  required?: boolean;
  type?: FieldType;
  email?: boolean;
  url?: boolean;
  phone?: boolean;
  uuid?: boolean;
  objectId?: boolean;
  alphanumeric?: boolean;
  allowSpaces?: boolean;
  minLength?: number;
  maxLength?: number;
  password?: boolean;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireNumbers?: boolean;
  requireSpecialChars?: boolean;
  min?: number;
  max?: number;
  date?: boolean;
  enum?: unknown[];
  arrayMinLength?: number;
  arrayMaxLength?: number;
  object?: boolean;
  boolean?: boolean;
  custom?: (value: unknown, data: Record<string, unknown>) => true | string;
}

export interface ValidationSchema {
  required?: string[];
  fields?: Record<string, FieldRule>;
  email?: boolean;
  password?: boolean;
}
