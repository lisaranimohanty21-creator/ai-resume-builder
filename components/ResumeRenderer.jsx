'use client';

import React, { memo, useMemo } from 'react';
import TemplateOne from '@/templates/TemplateOne.jsx';
import TemplateTwo from '@/templates/TemplateTwo.jsx';
import TemplateMinimal from '@/templates/TemplateMinimal.jsx';
import TemplateCreative from '@/templates/TemplateCreative.jsx';
import TemplateModern from '@/templates/TemplateModern.jsx';
import TemplateExecutive from '@/templates/TemplateExecutive.jsx';
import TemplateTech from '@/templates/TemplateTech.jsx';
import TemplateAcademic from '@/templates/TemplateAcademic.jsx';
import TemplateSimple from '@/templates/TemplateSimple.jsx';
import TemplateColorful from '@/templates/TemplateColorful.jsx';
import { createDefaultCustomization, DEFAULT_TEMPLATE_ID } from '@/lib/templateConfig.js';

const TEMPLATE_COMPONENTS = {
  template1: TemplateOne,
  template2: TemplateTwo,
  minimal: TemplateMinimal,
  creative: TemplateCreative,
  modern: TemplateModern,
  executive: TemplateExecutive,
  tech: TemplateTech,
  academic: TemplateAcademic,
  simple: TemplateSimple,
  colorful: TemplateColorful,
};

const normalizeTemplateId = (templateId) => (
  TEMPLATE_COMPONENTS[templateId] ? templateId : DEFAULT_TEMPLATE_ID
);

const prepareCustomization = (templateId, resumeCustomization = {}, overrideCustomization = {}) => {
  if (templateId !== 'creative') return undefined;

  return {
    ...createDefaultCustomization(),
    ...resumeCustomization,
    ...overrideCustomization,
  };
};

const ResumeRenderer = ({
  resume,
  templateId = DEFAULT_TEMPLATE_ID,
  customization,
  containerId = 'resume-preview',
}) => {
  const resolvedTemplateId = normalizeTemplateId(templateId);
  const TemplateComponent = TEMPLATE_COMPONENTS[resolvedTemplateId];

  const mergedCustomization = useMemo(
    () => prepareCustomization(resolvedTemplateId, resume?.customization, customization),
    [resolvedTemplateId, resume?.customization, customization]
  );

  // Pass section order and normalized certifications to templates
  const enhancedResume = useMemo(() => {
    if (!resume) return resume;
    
    const rawCerts = Array.isArray(resume.certifications) ? resume.certifications : [];
    const expectsObjects = ['modern', 'tech', 'simple', 'executive', 'colorful', 'academic'].includes(resolvedTemplateId);
    
    const normalizedCerts = rawCerts.map((c) => {
      if (expectsObjects) {
        return typeof c === 'string' ? { name: c, issuer: '', year: '' } : c;
      } else {
        return typeof c === 'string' ? c : (c.name || '');
      }
    });

    return {
      ...resume,
      certifications: normalizedCerts,
      _sectionOrder: resume.sectionOrder, // Pass order to templates
    };
  }, [resume, resolvedTemplateId]);

  return (
    <div id={containerId}>
      {resolvedTemplateId === 'creative' ? (
        <TemplateComponent resume={enhancedResume} customization={mergedCustomization} />
      ) : (
        <TemplateComponent resume={enhancedResume} />
      )}
    </div>
  );
};

export default memo(ResumeRenderer);
