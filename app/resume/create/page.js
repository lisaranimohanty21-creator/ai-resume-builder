'use client';

import React, { useEffect } from 'react';
import { useResumeStore } from '@/lib/store.js';
import ResumeWizard from '@/components/ResumeWizard.jsx';

export default function CreateResumePage() {
  const { initializeNewResume } = useResumeStore();

  useEffect(() => {
    initializeNewResume();
  }, [initializeNewResume]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ResumeWizard />
      </div>
    </div>
  );
}
