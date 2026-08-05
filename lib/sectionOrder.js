/**
 * Utility to reorder resume sections based on user preference
 */

const DEFAULT_SECTION_ORDER = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'customSections',
];

/**
 * Reorder resume data sections according to user's preferred order
 * @param {Object} resume - Resume data
 * @param {Array} sectionOrder - Array of section IDs in desired order
 * @returns {Object} Resume with reordered sections
 */
export function reorderResumeSections(resume, sectionOrder = DEFAULT_SECTION_ORDER) {
  if (!resume) return resume;

  const order = sectionOrder && sectionOrder.length > 0 ? sectionOrder : DEFAULT_SECTION_ORDER;
  
  return {
    ...resume,
    _sectionOrder: order, // Store the order for templates to use
  };
}

/**
 * Get sections in the correct order for rendering
 * @param {Object} resume - Resume data
 * @returns {Array} Array of section objects with id and data
 */
export function getOrderedSections(resume) {
  if (!resume) return [];

  const order = resume.sectionOrder || resume._sectionOrder || DEFAULT_SECTION_ORDER;

  const sectionMap = {
    summary: { id: 'summary', data: resume.summary },
    experience: { id: 'experience', data: resume.experience },
    education: { id: 'education', data: resume.education },
    skills: { id: 'skills', data: resume.skills },
    projects: { id: 'projects', data: resume.projects },
    certifications: { id: 'certifications', data: resume.certifications },
    customSections: { id: 'customSections', data: resume.customSections },
  };

  return order
    .map(sectionId => sectionMap[sectionId])
    .filter(section => {
      // Filter out sections without data
      if (!section || !section.data) return false;
      if (Array.isArray(section.data)) return section.data.length > 0;
      if (typeof section.data === 'string') return section.data.trim().length > 0;
      return true;
    });
}

export { DEFAULT_SECTION_ORDER };
