// Resume data model for ATS Resume Builder
import { createDefaultCustomization, DEFAULT_TEMPLATE_ID } from '../lib/templateConfig.js';

export const resumeSchema = {
  id: '',
  personalInfo: {
    name: '',
    email: '',
    phone: '',
    linkedin: '',
    github: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  certifications: [],
  projects: [],
  customSections: [],
  template: DEFAULT_TEMPLATE_ID,
  customization: createDefaultCustomization(),
};

export const createEmptyResume = () => ({
  id: Date.now().toString(),
  personalInfo: {
    name: '',
    email: '',
    phone: '',
    linkedin: '',
    github: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  certifications: [],
  projects: [],
  customSections: [],
  template: DEFAULT_TEMPLATE_ID,
  customization: createDefaultCustomization(),
});

export const createEmptyExperience = () => ({
  role: '',
  company: '',
  start: '',
  end: '',
  bullets: [''],
});

export const createEmptyEducation = () => ({
  school: '',
  degree: '',
  year: '',
});

export const createEmptyProject = () => ({
  name: '',
  description: '',
});

export const createEmptyCustomSection = () => ({
  title: '',
  content: '',
});
