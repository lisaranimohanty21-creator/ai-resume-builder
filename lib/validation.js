/**
 * Form validation utilities for resume builder
 */

// Email validation
export const validateEmail = (email) => {
  if (!email) return { valid: true, error: null };
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const valid = emailRegex.test(email);
  
  return {
    valid,
    error: valid ? null : 'Please enter a valid email address',
  };
};

// Phone validation (flexible format)
export const validatePhone = (phone) => {
  if (!phone) return { valid: true, error: null };
  
  // Remove all non-digit characters for validation
  const digitsOnly = phone.replace(/\D/g, '');
  const valid = digitsOnly.length >= 10 && digitsOnly.length <= 15;
  
  return {
    valid,
    error: valid ? null : 'Please enter a valid phone number (10-15 digits)',
  };
};

// URL validation
export const validateUrl = (url) => {
  if (!url) return { valid: true, error: null };
  
  try {
    // Add protocol if missing
    const urlToTest = url.startsWith('http') ? url : `https://${url}`;
    new URL(urlToTest);
    return { valid: true, error: null };
  } catch {
    return {
      valid: false,
      error: 'Please enter a valid URL (e.g., linkedin.com/in/yourname)',
    };
  }
};

// Required field validation
export const validateRequired = (value, fieldName = 'This field') => {
  const valid = value && value.toString().trim().length > 0;
  
  return {
    valid,
    error: valid ? null : `${fieldName} is required`,
  };
};

// Date validation
export const validateDate = (date) => {
  if (!date) return { valid: true, error: null };
  
  const dateRegex = /^(0?[1-9]|1[0-2])\/\d{4}$|^\d{4}$/;
  const valid = dateRegex.test(date) || date.toLowerCase() === 'present';
  
  return {
    valid,
    error: valid ? null : 'Please enter a valid date (MM/YYYY or YYYY)',
  };
};

// Date range validation
export const validateDateRange = (startDate, endDate) => {
  if (!startDate || !endDate || endDate.toLowerCase() === 'present') {
    return { valid: true, error: null };
  }
  
  // Parse dates
  const parseDate = (date) => {
    if (date.includes('/')) {
      const [month, year] = date.split('/');
      return new Date(year, month - 1);
    }
    return new Date(date, 0);
  };
  
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  const valid = start <= end;
  
  return {
    valid,
    error: valid ? null : 'End date must be after start date',
  };
};

// Personal info validation
export const validatePersonalInfo = (personalInfo) => {
  const errors = {};
  
  if (!personalInfo.name || personalInfo.name.trim().length === 0) {
    errors.name = 'Name is required';
  }
  
  const emailValidation = validateEmail(personalInfo.email);
  if (!emailValidation.valid) {
    errors.email = emailValidation.error;
  }
  
  const phoneValidation = validatePhone(personalInfo.phone);
  if (!phoneValidation.valid) {
    errors.phone = phoneValidation.error;
  }
  
  const linkedinValidation = validateUrl(personalInfo.linkedin);
  if (!linkedinValidation.valid) {
    errors.linkedin = linkedinValidation.error;
  }
  
  const githubValidation = validateUrl(personalInfo.github);
  if (!githubValidation.valid) {
    errors.github = githubValidation.error;
  }
  
  const websiteValidation = validateUrl(personalInfo.website);
  if (!websiteValidation.valid) {
    errors.website = websiteValidation.error;
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Experience validation
export const validateExperience = (experience) => {
  const errors = {};
  
  if (!experience.role || experience.role.trim().length === 0) {
    errors.role = 'Job title is required';
  }
  
  if (!experience.company || experience.company.trim().length === 0) {
    errors.company = 'Company name is required';
  }
  
  const startDateValidation = validateDate(experience.start);
  if (!startDateValidation.valid) {
    errors.start = startDateValidation.error;
  }
  
  const endDateValidation = validateDate(experience.end);
  if (!endDateValidation.valid) {
    errors.end = endDateValidation.error;
  }
  
  const dateRangeValidation = validateDateRange(experience.start, experience.end);
  if (!dateRangeValidation.valid) {
    errors.dateRange = dateRangeValidation.error;
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Education validation
export const validateEducation = (education) => {
  const errors = {};
  
  if (!education.degree || education.degree.trim().length === 0) {
    errors.degree = 'Degree is required';
  }
  
  if (!education.school || education.school.trim().length === 0) {
    errors.school = 'School name is required';
  }
  
  const startDateValidation = validateDate(education.start);
  if (!startDateValidation.valid) {
    errors.start = startDateValidation.error;
  }
  
  const endDateValidation = validateDate(education.end);
  if (!endDateValidation.valid) {
    errors.end = endDateValidation.error;
  }
  
  const dateRangeValidation = validateDateRange(education.start, education.end);
  if (!dateRangeValidation.valid) {
    errors.dateRange = dateRangeValidation.error;
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Project validation
export const validateProject = (project) => {
  const errors = {};
  
  if (!project.name || project.name.trim().length === 0) {
    errors.name = 'Project name is required';
  }
  
  if (!project.description || project.description.trim().length === 0) {
    errors.description = 'Project description is required';
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Summary validation
export const validateSummary = (summary) => {
  if (!summary || summary.trim().length === 0) {
    return {
      valid: false,
      error: 'Professional summary is required',
    };
  }
  
  const wordCount = summary.trim().split(/\s+/).length;
  if (wordCount < 20) {
    return {
      valid: false,
      error: 'Summary should be at least 20 words',
    };
  }
  
  if (wordCount > 200) {
    return {
      valid: false,
      error: 'Summary should not exceed 200 words',
    };
  }
  
  return { valid: true, error: null };
};

// Skills validation
export const validateSkills = (skills) => {
  if (!skills || skills.length === 0) {
    return {
      valid: false,
      error: 'Add at least 3 skills',
    };
  }
  
  if (skills.length < 3) {
    return {
      valid: false,
      error: `Add at least ${3 - skills.length} more skill${skills.length === 2 ? '' : 's'}`,
    };
  }
  
  return { valid: true, error: null };
};
