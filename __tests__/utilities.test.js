import { describe, it, expect } from '@jest/globals';
import { isValidEmail } from '../lib/auth';
import { getTemplateName, getTemplateDescription } from '../lib/templateConfig';
import { reorderResumeSections, getOrderedSections } from '../lib/sectionOrder';

describe('Auth Utilities', () => {
  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name+tag@example.co.uk')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });
});

describe('Template Config', () => {
  describe('getTemplateName', () => {
    it('should return template name for valid key', () => {
      expect(getTemplateName('template1')).toBe('Professional');
      expect(getTemplateName('modern')).toBe('Modern Sidebar');
      expect(getTemplateName('tech')).toBe('Tech');
    });

    it('should return capitalized key for unknown template', () => {
      expect(getTemplateName('unknown')).toBe('Unknown');
    });

    it('should return "Template" for invalid input', () => {
      expect(getTemplateName('')).toBe('Template');
    });
  });

  describe('getTemplateDescription', () => {
    it('should return description for valid template', () => {
      expect(getTemplateDescription('template1')).toBe('Clean ATS-friendly design');
      expect(getTemplateDescription('executive')).toBe('Bold professional design');
    });

    it('should return empty string for unknown template', () => {
      expect(getTemplateDescription('unknown')).toBe('');
    });
  });
});

describe('Section Order Utilities', () => {
  const mockResume = {
    summary: 'Test summary',
    experience: [{ role: 'Developer', company: 'Tech Co' }],
    education: [],
    skills: ['JavaScript', 'React'],
    projects: [],
    certifications: [],
    customSections: [],
  };

  describe('reorderResumeSections', () => {
    it('should add _sectionOrder to resume', () => {
      const order = ['skills', 'experience', 'summary'];
      const result = reorderResumeSections(mockResume, order);
      expect(result._sectionOrder).toEqual(order);
    });

    it('should use default order if none provided', () => {
      const result = reorderResumeSections(mockResume);
      expect(result._sectionOrder).toBeDefined();
      expect(Array.isArray(result._sectionOrder)).toBe(true);
    });

    it('should return resume as-is if null', () => {
      expect(reorderResumeSections(null)).toBe(null);
    });
  });

  describe('getOrderedSections', () => {
    it('should return ordered sections with data', () => {
      const resume = {
        ...mockResume,
        sectionOrder: ['skills', 'experience', 'summary'],
      };
      const ordered = getOrderedSections(resume);
      
      expect(ordered.length).toBeGreaterThan(0);
      expect(ordered[0].id).toBe('skills');
      expect(ordered[1].id).toBe('experience');
    });

    it('should filter out empty sections', () => {
      const ordered = getOrderedSections(mockResume);
      const educationSection = ordered.find(s => s.id === 'education');
      expect(educationSection).toBeUndefined(); // Education is empty array
    });

    it('should return empty array for null resume', () => {
      expect(getOrderedSections(null)).toEqual([]);
    });
  });
});
