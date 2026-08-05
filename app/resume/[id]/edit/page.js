'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useResumeStore } from '../../../../lib/store';
import ResumeWizard from '../../../../components/ResumeWizard';
import AutoSaveIndicator from '../../../../components/AutoSaveIndicator';
import ATSScorePanel from '../../../../components/ATSScorePanel';
import CustomizationPanel from '../../../../components/CustomizationPanel';
import { useState } from 'react';
import SectionOrderManager from '../../../../components/SectionOrderManager';

export default function EditResumePage({ params }) {
  const [isCustomizationOpen, setCustomizationOpen] = useState(false);
  const router = useRouter();
  const { currentResume, loadResume } = useResumeStore();
  
  useEffect(() => {
    if (params.id) {
      loadResume(params.id);
    }
  }, [params.id, loadResume]);

  if (!currentResume || currentResume.id !== params.id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading resume...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-4">
                Edit Resume
                <AutoSaveIndicator />
              </h1>
              <p className="text-gray-600 mt-2">
                Update your resume information using the step-by-step wizard
              </p>
            </div>
            <div className="flex items-center gap-3">
              <SectionOrderManager />
              <button
                onClick={() => setCustomizationOpen(true)}
                className="px-4 py-2 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors border border-blue-200"
                title="Customize Template"
              >
                🎨 Customize
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Resume Wizard */}
          <div className="flex-1 min-w-0">
            <ResumeWizard isEditing={true} />
          </div>
          {/* ATS Score Sidebar */}
          <div className="w-full lg:w-96">
            <ATSScorePanel />
          </div>
        </div>
        {/* Customization Modal */}
        <CustomizationPanel isOpen={isCustomizationOpen} onClose={() => setCustomizationOpen(false)} />
      </div>
    </div>
  );
}
