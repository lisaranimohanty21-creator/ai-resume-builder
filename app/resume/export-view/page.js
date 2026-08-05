'use client';

import React, { useEffect, useState } from 'react';
import ResumeRenderer from '@/components/ResumeRenderer';

export default function ExportView() {
  const [data, setData] = useState(null);

  useEffect(() => {
    // Read data injected by Puppeteer or use localStorage as fallback for testing
    const resumeData = window.__RESUME_DATA__ || JSON.parse(localStorage.getItem('resumeData') || '{}');
    const templateId = window.__TEMPLATE_ID__ || localStorage.getItem('templateId') || 'template1';
    const customization = window.__CUSTOMIZATION__ || JSON.parse(localStorage.getItem('customization') || '{}');

    if (resumeData) {
      setData({ resumeData, templateId, customization });
    }
  }, []);

  if (!data) return <div className="p-8 text-center">Loading export view...</div>;

  return (
    <div className="bg-white min-h-screen">
      <ResumeRenderer 
        resume={data.resumeData} 
        templateId={data.templateId} 
        customization={data.customization}
        containerId="resume-export-inner"
      />
    </div>
  );
}
