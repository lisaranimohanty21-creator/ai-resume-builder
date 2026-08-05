import React from 'react';
import { createRoot } from 'react-dom/client';
import ResumeRenderer from '@/components/ResumeRenderer.jsx';

/**
 * Renders the resume preview (with correct template/customization) into a hidden DOM node for export.
 * Returns the DOM node containing the rendered resume.
 */
export async function renderResumeToDOM({ resume, templateId, customization }) {
  // Remove any previous export node
  const existing = document.getElementById('resume-export-temp');
  if (existing) existing.remove();

  // Create a hidden container
  const container = document.createElement('div');
  container.id = 'resume-export-temp';
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '794px';
  container.style.padding = '0';
  container.style.boxSizing = 'border-box';
  container.style.background = '#fff';
  container.style.zIndex = '-1';
  document.body.appendChild(container);

  // Render the resume preview into the container
  await new Promise((resolve) => {
    const root = createRoot(container);
    root.render(
      <ResumeRenderer
        resume={resume}
        templateId={templateId}
        customization={customization}
        containerId="resume-export-inner"
      />
    );
    // Wait a tick for React to flush
    setTimeout(resolve, 100);
  });

  // Return the inner resume node
  return document.getElementById('resume-export-inner');
}

export function cleanupExportDOM() {
  const existing = document.getElementById('resume-export-temp');
  if (existing) existing.remove();
}
