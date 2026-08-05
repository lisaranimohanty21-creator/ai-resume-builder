import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { ArrowLeft, Upload, AlertCircle } from 'lucide-react';
import { useResumeStore } from '../lib/store';
import { useNotificationStore } from '../lib/notifications';
import { ResumeExtractor } from '../services/resumeExtractor.js';
import PersonalInfoForm from './forms/PersonalInfoForm';
import SummaryForm from './forms/SummaryForm';
import ExperienceForm from './forms/ExperienceForm';
import EducationForm from './forms/EducationForm';
import SkillsForm from './forms/SkillsForm';
import ProjectsForm from './forms/ProjectsForm';
import CertificationsForm from './forms/CertificationsForm';
import CustomSectionsForm from './forms/CustomSectionsForm';
import AILoader from './AILoader';
import { createEmptyExperience, createEmptyResume } from '../types/resume';
import { generateTargetedSummary, generateCategorizedSkills, generateQuantifiedBulletPoints, parseResumeWithAI } from '../lib/enhanced-ai';

const steps = [
  { id: 1, name: 'Personal Info', component: PersonalInfoForm },
  { id: 2, name: 'Summary', component: SummaryForm },
  { id: 3, name: 'Experience', component: ExperienceForm },
  { id: 4, name: 'Education', component: EducationForm },
  { id: 5, name: 'Skills', component: SkillsForm },
  { id: 6, name: 'Projects', component: ProjectsForm },
  { id: 7, name: 'Certifications', component: CertificationsForm },
  { id: 8, name: 'Additional', component: CustomSectionsForm },
];

const ResumeWizard = ({ isEditing = false }) => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const { currentResume, saveResume, createResume, updateCurrentResume } = useResumeStore();
  const { addNotification } = useNotificationStore();

  // Track unsaved changes
  useEffect(() => {
    setHasUnsavedChanges(true);
  }, [currentResume]);

  // Warn user before leaving
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);
  const CurrentStepComponent = steps.find(step => step.id === currentStep)?.component;
  const handleNext = async () => {
    setIsSaving(true);
    try {
      if (currentStep < steps.length) {
        // Auto-save progress before moving to next step
        await saveResume();
        setCurrentStep(currentStep + 1);
        setHasUnsavedChanges(false);
        addNotification({
          type: 'success',
          message: 'Section saved successfully!',
          duration: 2000
        });
      } else {
        // Final step - save and redirect
        const resumeId = isEditing ? currentResume.id : createResume();
        await saveResume();
        setHasUnsavedChanges(false);
        addNotification({
          type: 'success',
          message: 'Resume completed successfully!'
        });
        router.push(`/resume/${resumeId}/preview`);
      }
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to save progress. Please try again.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  const handleBackToDashboard = async () => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm(
        'You have unsaved changes. Do you want to save your progress before leaving?'
      );
      if (confirmed) {
        setIsSaving(true);
        try {
          await saveResume();
          setHasUnsavedChanges(false);
          addNotification({
            type: 'success',
            message: 'Progress saved successfully!'
          });
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to save progress.'
          });
          return; // Don't navigate if save failed
        } finally {
          setIsSaving(false);
        }
      }
    }
    router.push('/dashboard');
  };

  // Resume upload and extraction
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      let rawText = '';
      let endpoint = '';
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        endpoint = '/api/extract-pdf';
      } else if (
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.type === 'application/msword' ||
        file.name.endsWith('.docx') ||
        file.name.endsWith('.doc')
      ) {
        endpoint = '/api/extract-docx';
      } else if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        endpoint = '/api/extract-txt';
      } else {
        addNotification({
          type: 'error',
          message: 'Unsupported file type. Please upload PDF, DOCX, or TXT.'
        });
        setIsExtracting(false);
        return;
      }

      // Upload file to the appropriate API endpoint
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData
      });
      if (!response.ok) {
        throw new Error('Failed to extract text from file.');
      }
      const data = await response.json();
      rawText = data.text || '';

      let parsedResume = null;
      let usedAIParser = false;

      // Use server-side AI parsing endpoint (more efficient, single API call)
      try {
        const parseResponse = await fetch('/api/parse-resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rawText })
        });

        if (parseResponse.ok) {
          const parseData = await parseResponse.json();
          if (parseData.parsed) {
            parsedResume = parseData.parsed;
            usedAIParser = true;
            console.log('Server-side AI Parsing successful');
          }
        } else {
          throw new Error('Server-side AI parsing failed');
        }
      } catch (aiErr) {
        console.warn('Server-side AI Parsing failed, falling back to client-side AI:', aiErr);

        // Fallback to client-side AI parsing
        try {
          parsedResume = await parseResumeWithAI(rawText);
          usedAIParser = true;
          console.log('Client-side AI Parsing successful');
        } catch (clientAiErr) {
          console.warn('Client-side AI Parsing failed, falling back to local regex extraction:', clientAiErr);
          parsedResume = ResumeExtractor.parseResumeText(rawText);
        }
      }

      ResumeExtractor.logExtractedData(parsedResume, usedAIParser ? 'AI Parsing' : 'Regex Parsing');

      // Fallbacks for missing data
      if (!parsedResume.personalInfo?.name) {
        parsedResume.personalInfo = parsedResume.personalInfo || {};
        parsedResume.personalInfo.name = 'Your Name';
      }
      if (!parsedResume.experience || !Array.isArray(parsedResume.experience) || parsedResume.experience.length === 0) {
        parsedResume.experience = [createEmptyExperience()];
      }

      // If we didn't use the AI parser, run separate AI operations as fallbacks
      if (!usedAIParser) {
        // AI summary and skills (optional, can be enhanced)
        try {
          parsedResume.summary = await generateTargetedSummary({
            personalInfo: parsedResume.personalInfo || {},
            experience: Array.isArray(parsedResume.experience) ? parsedResume.experience : [],
            skills: Array.isArray(parsedResume.skills) ? parsedResume.skills : [],
            targetJob: '',
            industry: ''
          });
        } catch (err) {
          parsedResume.summary = parsedResume.summary || '';
        }
        try {
          const aiSkills = await generateCategorizedSkills({
            experience: Array.isArray(parsedResume.experience) ? parsedResume.experience : [],
            education: Array.isArray(parsedResume.education) ? parsedResume.education : [],
            targetRole: '',
            industry: ''
          });
          parsedResume.skills = aiSkills.technical || [];
        } catch (err) {
          parsedResume.skills = Array.isArray(parsedResume.skills) ? parsedResume.skills : [];
        }
        // AI bullets for experience
        try {
          for (let i = 0; i < parsedResume.experience.length; i++) {
            const exp = parsedResume.experience[i];
            if (exp.role && exp.company && exp.role.trim() && exp.company.trim()) {
              try {
                exp.bullets = await generateQuantifiedBulletPoints({
                  role: exp.role,
                  company: exp.company,
                  responsibilities: '',
                  achievements: '',
                  metrics: ''
                });
              } catch {
                exp.bullets = exp.bullets || [];
              }
            } else {
              exp.bullets = exp.bullets || [];
            }
          }
        } catch { }
      }

      // Validate and clean
      parsedResume = ResumeExtractor.validateAndCleanResumeData(parsedResume);
      const emptyResume = createEmptyResume();
      const mergedResume = {
        ...emptyResume,
        ...parsedResume,
        personalInfo: {
          ...emptyResume.personalInfo,
          ...parsedResume.personalInfo
        }
      };
      updateCurrentResume(mergedResume);
      setTimeout(() => setCurrentStep(1), 100);
      setHasUnsavedChanges(true);
      setShowUploadModal(false);
      addNotification({
        type: 'success',
        message: 'Resume data extracted and mapped! You can now edit and customize it.'
      });
    } catch (error) {
      let errorMessage = 'Failed to extract resume data. Please try again or enter manually.';
      if (error.message && error.message.includes('formatting')) {
        errorMessage = error.message + ' Try uploading a resume with a cleaner format or enter your information manually.';
      } else if (error.message && error.message.includes('AI')) {
        errorMessage = 'AI processing failed. Your resume was partially extracted, but some data may be missing.';
      } else {
        errorMessage = error.message || errorMessage;
      }
      addNotification({
        type: 'error',
        message: errorMessage
      });
    } finally {
      setIsExtracting(false);
    }
  };

  // Fallback extraction for browsers that don't support the libraries
  const fallbackExtraction = async (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        // Basic text extraction for fallback
        resolve({
          personalInfo: {
            name: '',
            email: '',
            phone: ''
          },
          summary: '',
          experience: [],
          education: [],
          skills: [],
          projects: [],
          certifications: [],
          customSections: []
        });
      };
      reader.readAsText(file);
    });
  };
  const handleStepClick = (stepId) => {
    if (isLoading || isSaving) return; // Prevent step changes during loading/saving
    setCurrentStep(stepId);
  };

  const getStepStatus = (stepId) => {
    if (stepId < currentStep) return 'completed';
    if (stepId === currentStep) return 'current';
    return 'pending';
  };
  return (
    <>
      <div className="max-w-6xl mx-auto">
        {/* Header with navigation */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditing ? 'Edit Resume' : 'Create New Resume'}
            </h1>
            <p className="text-gray-600 mt-1">
              Step {currentStep} of {steps.length} - {steps.find(s => s.id === currentStep)?.name}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!isEditing && (<Button
              variant="outline"
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-2"
              disabled={isLoading || isSaving}
            >
              <Upload className="h-4 w-4" />
              Upload Resume
            </Button>
            )}
            <Button
              variant="ghost"
              onClick={handleBackToDashboard}
              className="flex items-center gap-2"
              disabled={isLoading || isSaving}
            >
              <ArrowLeft className="h-4 w-4" />
              {isSaving ? 'Saving...' : 'Back to Dashboard'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Progress Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-lg">Progress</CardTitle>
                <CardDescription>
                  {hasUnsavedChanges && (
                    <div className="flex items-center gap-2 text-orange-600">
                      <AlertCircle className="h-4 w-4" />
                      Unsaved changes
                    </div>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {steps.map((step) => {
                    const status = getStepStatus(step.id);
                    return (<button
                      key={step.id}
                      onClick={() => handleStepClick(step.id)}
                      disabled={isLoading || isSaving}
                      className={`w-full text-left p-3 rounded-lg transition-all ${status === 'current'
                          ? 'bg-blue-100 text-blue-900 border-2 border-blue-300'
                          : status === 'completed'
                            ? 'bg-green-50 text-green-900 border border-green-200 hover:bg-green-100'
                            : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                        } ${(isLoading || isSaving) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium mr-3 ${status === 'current'
                            ? 'bg-blue-600 text-white'
                            : status === 'completed'
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-300 text-gray-600'
                          }`}>
                          {status === 'completed' ? '✓' : step.id}
                        </div>
                        <span className="font-medium">{step.name}</span>
                      </div>
                    </button>
                    );
                  })}
                </div>

                {/* Progress Bar */}
                <div className="mt-6">
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>{Math.round((currentStep / steps.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${(currentStep / steps.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Tips */}
                <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-medium text-yellow-800 mb-1">💡 Tip</h4>
                  <p className="text-sm text-yellow-700">
                    {currentStep === 1 && "Make sure your contact information is accurate and professional."}
                    {currentStep === 2 && "A strong summary should highlight your key achievements and skills."}
                    {currentStep === 3 && "Use action verbs and quantify your achievements when possible."}
                    {currentStep === 4 && "Include relevant coursework and academic achievements."}
                    {currentStep === 5 && "Focus on skills relevant to your target position."}
                    {currentStep === 6 && "Showcase projects that demonstrate your abilities."}
                    {currentStep === 7 && "Include professional certifications and licenses."}
                    {currentStep === 8 && "Add any additional sections that strengthen your profile."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Form Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 ${'bg-blue-600 text-white'
                    }`}>
                    {currentStep}
                  </div>
                  {steps.find(step => step.id === currentStep)?.name}
                </CardTitle>
                <CardDescription>
                  {currentStep === 1 && "Enter your basic contact information"}
                  {currentStep === 2 && "Write a compelling professional summary"}
                  {currentStep === 3 && "Add your work experience"}
                  {currentStep === 4 && "Include your educational background"}
                  {currentStep === 5 && "List your technical and soft skills"}
                  {currentStep === 6 && "Showcase your key projects"}
                  {currentStep === 7 && "Add certifications and licenses"}
                  {currentStep === 8 && "Include any additional relevant sections"}
                </CardDescription>
              </CardHeader>            <CardContent>
                {CurrentStepComponent && (
                  <CurrentStepComponent
                    isLoading={isLoading}
                    isSaving={isSaving}
                  />
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-8 pt-6 border-t">                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 1 || isLoading || isSaving}
                >
                  Previous
                </Button>
                  <div className="flex space-x-3">                  <Button
                    variant="outline"
                    onClick={async () => {
                      setIsSaving(true);
                      try {
                        await saveResume();
                        setHasUnsavedChanges(false);
                        addNotification({
                          type: 'success',
                          message: 'Resume draft saved successfully!'
                        });
                        router.push('/dashboard');
                      } catch (error) {
                        addNotification({
                          type: 'error',
                          message: 'Failed to save resume draft.'
                        });
                      } finally {
                        setIsSaving(false);
                      }
                    }}
                    disabled={isLoading || isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save & Exit'}
                  </Button>
                    {currentStep === steps.length && (<Button
                      variant="default"
                      onClick={async () => {
                        setIsSaving(true);
                        try {
                          const resumeId = isEditing ? currentResume.id : createResume();
                          await saveResume();
                          setHasUnsavedChanges(false);
                          addNotification({
                            type: 'info',
                            message: 'Previewing your resume.'
                          });
                          router.push(`/resume/${resumeId}/preview`);
                        } catch (error) {
                          addNotification({
                            type: 'error',
                            message: 'Failed to save resume.'
                          });
                        } finally {
                          setIsSaving(false);
                        }
                      }}
                      disabled={isLoading || isSaving}
                    >
                      {isSaving ? 'Saving...' : 'Preview Resume'}
                    </Button>
                    )}                  <Button onClick={handleNext} disabled={isLoading || isSaving}>
                      {isSaving ? 'Saving...' : (currentStep === steps.length ? 'Complete Resume' : 'Next')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Upload Existing Resume</h3>
            <p className="text-gray-600 mb-4">
              Upload your existing resume (PDF or Word) and we'll extract the information automatically.
            </p>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">
                Drag and drop your resume here, or click to browse
              </p>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
                id="resume-upload"
                disabled={isExtracting}
              />
              <label
                htmlFor="resume-upload"
                className="inline-block bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700 disabled:opacity-50"
              >
                {isExtracting ? 'Extracting...' : 'Choose File'}
              </label>
              {isExtracting && (
                <div className="mt-4 flex flex-col items-center">
                  <div className="mb-2">
                    <svg className="animate-spin h-6 w-6 text-blue-600" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                  <span className="text-blue-700 font-medium">Extracting resume data with AI...</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">            <Button
              variant="outline"
              onClick={() => setShowUploadModal(false)}
              disabled={isExtracting || isLoading || isSaving}
            >
              Cancel
            </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ResumeWizard;
