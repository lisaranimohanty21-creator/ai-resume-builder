import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createEmptyResume } from '../types/resume.js';
import { createDefaultCustomization, DEFAULT_TEMPLATE_ID } from './templateConfig.js';

const defaultCustomization = () => createDefaultCustomization();

const ensureResumeDefaults = (resume) => {
  if (!resume) return createEmptyResume();

  return {
    ...resume,
    personalInfo: {
      ...(resume.personalInfo || {}),
    },
    experience: Array.isArray(resume.experience) ? resume.experience : [],
    education: Array.isArray(resume.education) ? resume.education : [],
    skills: Array.isArray(resume.skills) ? resume.skills : [],
    certifications: Array.isArray(resume.certifications) ? resume.certifications : [],
    projects: Array.isArray(resume.projects) ? resume.projects : [],
    customSections: Array.isArray(resume.customSections) ? resume.customSections : [],
  template: resume.template || DEFAULT_TEMPLATE_ID,
    customization: {
      ...defaultCustomization(),
      ...(resume.customization || {}),
    },
  };
};

// Resume store for managing current resume being edited
export const useResumeStore = create(
  persist(
    (set, get) => {
      const initialResume = createEmptyResume();

      return {
        currentResume: initialResume,
        savedResumes: [],
        currentStep: 0,
  selectedTemplate: initialResume.template,
        
        // Debug flag to trace state updates
        _debugMode: false,
        // Resume management
        setCurrentResume: (resume) => {
          const hydrated = ensureResumeDefaults(resume);
          // console.log("[ResumeStore] Setting current resume:", hydrated);
          set({ currentResume: hydrated, selectedTemplate: hydrated.template });
        },
        updateCurrentResume: (updates) => {
          // console.log("[ResumeStore] Updating current resume with:", updates);
          set((state) => {
            const updatedResume = ensureResumeDefaults({
              ...state.currentResume,
              ...updates,
            });
            // console.log("[ResumeStore] New resume state:", updatedResume);
            return { currentResume: updatedResume, selectedTemplate: updatedResume.template };
          });
        },
        updatePersonalInfo: (info) => {
          // console.log("[ResumeStore] Updating personal info with:", info);
          set((state) => {
            const updatedPersonalInfo = { ...state.currentResume.personalInfo, ...info };
            // console.log("[ResumeStore] New personal info state:", updatedPersonalInfo);
            return {
              currentResume: {
                ...state.currentResume,
                personalInfo: updatedPersonalInfo
              }
            };
          });
        },
        updateSummary: (summary) => {
          // console.log("[ResumeStore] Updating summary with:", summary);
          set((state) => ({
            currentResume: { ...state.currentResume, summary }
          }));
        },      updateExperience: (experience) => {
          // console.log("[ResumeStore] Updating experience with:", experience);
          // Ensure experience is always a valid array
          const validExperience = Array.isArray(experience) ? experience : [];
          set((state) => ({
            currentResume: { ...state.currentResume, experience: validExperience }
          }));
        },updateEducation: (education) => {
          // console.log("[ResumeStore] Updating education with:", education);
          // Ensure education is always a valid array
          const validEducation = Array.isArray(education) ? education : [];
          set((state) => ({
            currentResume: { ...state.currentResume, education: validEducation }
          }));
        },      updateSkills: (skills) => {
          // console.log("[ResumeStore] Updating skills with:", skills);
          // Ensure skills is always a valid array
          const validSkills = Array.isArray(skills) ? skills : [];
          set((state) => ({
            currentResume: { ...state.currentResume, skills: validSkills }
          }));
        },      updateProjects: (projects) => {
          // console.log("[ResumeStore] Updating projects with:", projects);
          // Ensure projects is always a valid array
          const validProjects = Array.isArray(projects) ? projects : [];
          set((state) => ({
            currentResume: { ...state.currentResume, projects: validProjects }
          }));
        },
        updateCertifications: (certifications) => {
          // console.log("[ResumeStore] Updating certifications with:", certifications);
          // Ensure certifications is always a valid array
          const validCertifications = Array.isArray(certifications) ? certifications : [];
          set((state) => ({
            currentResume: { ...state.currentResume, certifications: validCertifications }
          }));
        },
        updateCustomSections: (customSections) => {
          // console.log("[ResumeStore] Updating customSections with:", customSections);
          // Ensure customSections is always a valid array
          const validCustomSections = Array.isArray(customSections) ? customSections : [];
          set((state) => ({
            currentResume: { ...state.currentResume, customSections: validCustomSections }
          }));
        },
        updateCustomization: (customizationUpdates) => {
          set((state) => {
            const updatedCustomization = {
              ...defaultCustomization(),
              ...(state.currentResume.customization || {}),
              ...customizationUpdates,
            };

            return {
              currentResume: {
                ...state.currentResume,
                customization: updatedCustomization,
              },
            };
          });
        },

        // Step navigation
        setCurrentStep: (step) => set({ currentStep: step }),
        nextStep: () => set((state) => ({ currentStep: Math.min(state.currentStep + 1, 7) })),
        prevStep: () => set((state) => ({ currentStep: Math.max(state.currentStep - 1, 0) })),
        
        // Template selection
        setSelectedTemplate: (template, customizationUpdates = null) => {
          set((state) => {
            const mergedCustomization = customizationUpdates
              ? {
                  ...defaultCustomization(),
                  ...(state.currentResume.customization || {}),
                  ...customizationUpdates,
                }
              : state.currentResume.customization || defaultCustomization();

            const updatedResume = {
              ...state.currentResume,
              template,
              customization: mergedCustomization,
            };

            return {
              selectedTemplate: template,
              currentResume: updatedResume,
            };
          });
        },
        
        // Save and manage resumes
        saveResume: () => {
          const { currentResume, savedResumes } = get();
          const resumeToSave = ensureResumeDefaults({
            ...currentResume,
            updatedAt: new Date().toISOString(),
          });
          const existingIndex = savedResumes.findIndex(r => r.id === currentResume.id);

          if (existingIndex >= 0) {
            // Update existing resume
            set({
              savedResumes: savedResumes.map((resume, index) =>
                index === existingIndex ? resumeToSave : resume
              ),
              currentResume: resumeToSave,
              selectedTemplate: resumeToSave.template,
            });
          } else {
            // Add new resume
            set({
              savedResumes: [...savedResumes, resumeToSave],
              currentResume: resumeToSave,
              selectedTemplate: resumeToSave.template,
            });
          }
        },
        
        loadResume: (id) => {
          const { savedResumes } = get();
          const resume = savedResumes.find(r => r.id === id);
          if (resume) {
            const hydrated = ensureResumeDefaults(resume);
            set({ currentResume: hydrated, selectedTemplate: hydrated.template });
          }
        },
        
        deleteResume: (id) => {
          set((state) => ({
            savedResumes: state.savedResumes.filter(r => r.id !== id)
          }));
        },
          createNewResume: () => {
          const freshResume = createEmptyResume();
          set({
            currentResume: freshResume,
            currentStep: 0,
            selectedTemplate: freshResume.template,
          });
        },

        initializeNewResume: () => {
          const freshResume = createEmptyResume();
          set({
            currentResume: freshResume,
            currentStep: 0,
            selectedTemplate: freshResume.template,
          });
        },

        createResume: () => {
          const { currentResume, savedResumes } = get();
          if (!currentResume.id) {
            // Generate new ID if not exists
            const newResume = ensureResumeDefaults({
              ...currentResume,
              id: Date.now().toString(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
            set({
              currentResume: newResume,
              savedResumes: [...savedResumes, newResume],
              selectedTemplate: newResume.template,
            });
            return newResume.id;
          }
          return currentResume.id;
        },
      };
    },
    {
      name: 'resume-storage',
    }
  )
);
