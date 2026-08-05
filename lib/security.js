/**
 * DEPRECATED: Security Utilities
 * 
 * ⚠️ WARNING: This file is NOT currently used in the application.
 * 
 * Only used by the deprecated lib/enhanced-auth.js file.
 * The application currently has minimal security validation.
 * 
 * TODO: Either:
 * 1. Delete this file if not needed
 * 2. Integrate security utilities into actual forms/API routes
 * 
 * Last reviewed: October 15, 2025
 */

// Security utilities for ATS Resume Builder
import DOMPurify from 'dompurify';
import rateLimit from 'express-rate-limit';

// Input sanitization
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return DOMPurify.sanitize(input.trim());
};

// Validate resume data structure
export const validateResumeData = (resume) => {
  const errors = [];
  
  if (!resume.personalInfo?.name) {
    errors.push('Name is required');
  }
  
  if (!resume.personalInfo?.email || !isValidEmail(resume.personalInfo.email)) {
    errors.push('Valid email is required');
  }
  
  // Add more validations...
  return errors;
};

// Email validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Rate limiting for API routes
export const createRateLimit = (windowMs = 15 * 60 * 1000, max = 100) => {
  return rateLimit({
    windowMs,
    max,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// JWT token utilities (for future implementation)
export const generateToken = () => {
  // TODO: Implementation needed
  throw new Error('Not implemented');
};

export const verifyToken = () => {
  // TODO: Implementation needed
  throw new Error('Not implemented');
};
