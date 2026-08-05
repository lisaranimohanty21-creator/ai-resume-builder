// Advanced creative template with customization options
'use client';

import React from 'react';

const DEFAULT_PRIMARY_COLOR = '#2563eb';
const DEFAULT_SECONDARY_COLOR = '#64748b';

const normalizeList = (value) => (Array.isArray(value) ? value : []);

const TemplateCreative = ({ resume, customization = {} }) => {
  if (!resume) {
    return (
      <div className="max-w-3xl mx-auto p-8 bg-white">
        <div className="text-center">
          <h1
            className="text-3xl font-bold mb-2"
            style={{ color: customization.primaryColor || DEFAULT_PRIMARY_COLOR }}
          >
            Your Name
          </h1>
          <p className="text-gray-600">Creative Professional Template</p>
        </div>
      </div>
    );
  }

  const {
    personalInfo = {},
    summary = '',
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    customSections = [],
  } = resume;

  const experienceList = normalizeList(experience);
  const educationList = normalizeList(education);
  const skillsList = normalizeList(skills);
  const projectsList = normalizeList(projects);
  const certificationsList = normalizeList(certifications);
  const customSectionList = normalizeList(customSections);

  const {
    primaryColor = DEFAULT_PRIMARY_COLOR,
    secondaryColor = DEFAULT_SECONDARY_COLOR,
    fontFamily = 'Inter, sans-serif',
    showIcons = true,
    layoutStyle = 'modern',
    accentStyle = 'line',
  } = customization;

  const getSpacingClass = () => {
    switch (layoutStyle) {
      case 'compact':
        return 'mb-4';
      case 'spacious':
        return 'mb-8';
      default:
        return 'mb-6';
    }
  };

  const renderSectionHeader = (title, icon = null) => {
    const baseClasses = 'font-bold uppercase tracking-wide text-lg mb-3';

    if (!title) return null;

    if (accentStyle === 'box') {
      return (
        <div
          className={`${baseClasses} p-2 rounded`}
          style={{ backgroundColor: primaryColor, color: 'white' }}
        >
          {showIcons && icon && <span className="mr-2">{icon}</span>}
          {title}
        </div>
      );
    }

    if (accentStyle === 'line') {
      return (
        <h2
          className={`${baseClasses} border-b-2 pb-1`}
          style={{ color: primaryColor, borderBottomColor: primaryColor }}
        >
          {showIcons && icon && <span className="mr-2">{icon}</span>}
          {title}
        </h2>
      );
    }

    return (
      <h2 className={baseClasses} style={{ color: primaryColor }}>
        {showIcons && icon && <span className="mr-2">{icon}</span>}
        {title}
      </h2>
    );
  };

  const renderBullets = (bullets) => {
    const list = normalizeList(bullets).filter((item) => typeof item === 'string' && item.trim().length > 0);
    if (list.length === 0) return null;

    return (
      <ul className="space-y-1 text-gray-800">
        {list.map((bullet, idx) => (
          <li key={`bullet-${idx}`} className="flex items-start">
            <span
              className="inline-block w-2 h-2 rounded-full mr-3 mt-2 flex-shrink-0"
              style={{ backgroundColor: primaryColor }}
            />
            {bullet}
          </li>
        ))}
      </ul>
    );
  };

  const spacingClass = getSpacingClass();

  return (
    <div
      className="max-w-3xl mx-auto p-8 bg-white text-gray-900 leading-relaxed"
      style={{ fontFamily }}
    >
      <header className={`${spacingClass} text-center`}>
        <div className="relative">
          <div
            className="absolute inset-0 h-24 rounded-lg opacity-10"
            style={{ backgroundColor: primaryColor }}
          />

          <div className="relative py-6">
            <h1 className="text-4xl font-bold mb-2" style={{ color: primaryColor }}>
              {personalInfo.name || 'Your Name'}
            </h1>

            <div className="flex flex-wrap justify-center gap-3 text-sm" style={{ color: secondaryColor }}>
              {personalInfo.email && (
                <span className="flex items-center">{showIcons && '📧'} {personalInfo.email}</span>
              )}
              {personalInfo.phone && (
                <span className="flex items-center">{showIcons && '📞'} {personalInfo.phone}</span>
              )}
              {personalInfo.linkedin && (
                <span className="flex items-center">{showIcons && '💼'} {personalInfo.linkedin}</span>
              )}
              {personalInfo.github && (
                <span className="flex items-center">{showIcons && '🔗'} {personalInfo.github}</span>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          {summary && (
            <section className={spacingClass}>
              {renderSectionHeader('Professional Summary', showIcons ? '📝' : null)}
              <div className="p-4 rounded-lg border-l-4 bg-gray-50" style={{ borderLeftColor: primaryColor }}>
                <p className="text-gray-800 italic">{summary}</p>
              </div>
            </section>
          )}

          {experienceList.length > 0 && (
            <section className={spacingClass}>
              {renderSectionHeader('Professional Experience', showIcons ? '💼' : null)}
              <div className="space-y-4">
                {experienceList.map((job, index) => (
                  <div key={`experience-${index}`} className="relative">
                    <div
                      className="absolute left-0 top-0 w-1 h-full rounded"
                      style={{ backgroundColor: primaryColor }}
                    />
                    <div className="pl-6">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2">
                        <div>
                          <h3 className="font-bold text-lg" style={{ color: primaryColor }}>
                            {job?.role || 'Role'}
                          </h3>
                          <p className="font-semibold" style={{ color: secondaryColor }}>
                            {job?.company || 'Company'}
                          </p>
                        </div>
                        <div className="text-sm italic" style={{ color: secondaryColor }}>
                          {(job?.start || 'Start')} - {(job?.end || 'Present')}
                        </div>
                      </div>

                      {job?.location && (
                        <p className="text-sm mb-2" style={{ color: secondaryColor }}>
                          📍 {job.location}
                        </p>
                      )}

                      {renderBullets(job?.bullets)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          {skillsList.length > 0 && (
            <section className={spacingClass}>
              {renderSectionHeader('Skills', showIcons ? '🎯' : null)}
              <div className="space-y-2">
                {skillsList.map((skill, index) => (
                  <div key={`skill-${index}`} className="flex items-center justify-between text-sm">
                    <span className="text-gray-800">{skill}</span>
                    <div className="flex space-x-1">
                      {[...Array(3)].map((_, dotIndex) => (
                        <div
                          key={`skill-dot-${index}-${dotIndex}`}
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: dotIndex < 2 ? primaryColor : '#e5e7eb' }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {educationList.length > 0 && (
            <section className={spacingClass}>
              {renderSectionHeader('Education', showIcons ? '🎓' : null)}
              <div className="space-y-3">
                {educationList.map((edu, index) => (
                  <div
                    key={`education-${index}`}
                    className="p-3 rounded border-l-2"
                    style={{ borderLeftColor: primaryColor }}
                  >
                    <h4 className="font-semibold text-gray-900">{edu?.degree || 'Degree'}</h4>
                    <p className="text-sm" style={{ color: secondaryColor }}>
                      {edu?.school || 'Institution'}
                    </p>
                    <p className="text-xs italic" style={{ color: secondaryColor }}>
                      {edu?.year || ''}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {certificationsList.length > 0 && (
            <section className={spacingClass}>
              {renderSectionHeader('Certifications', showIcons ? '🏆' : null)}
              <div className="space-y-2">
                {certificationsList.map((cert, index) => (
                  <div key={`cert-${index}`} className="flex items-center text-sm">
                    <span
                      className="inline-block w-2 h-2 rounded-full mr-2"
                      style={{ backgroundColor: primaryColor }}
                    />
                    {cert}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {projectsList.length > 0 && (
        <section className={`${spacingClass} mt-8`}>
          {renderSectionHeader('Notable Projects', showIcons ? '🚀' : null)}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectsList.map((project, index) => (
              <div
                key={`project-${index}`}
                className="p-4 rounded-lg border-2 border-gray-200 hover:shadow-md transition-shadow"
              >
                <h4 className="font-semibold mb-2" style={{ color: primaryColor }}>
                  {project?.name || 'Project Name'}
                </h4>
                <p className="text-sm text-gray-700">{project?.description || ''}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {customSectionList.length > 0 && (
        <div className="mt-8 space-y-6">
          {customSectionList.map((section, index) => (
            section && section.title && section.content ? (
              <section key={`custom-${index}`} className={spacingClass}>
                {renderSectionHeader(section.title, showIcons ? '📋' : null)}
                <div
                  className="p-4 rounded-lg border-l-4"
                  style={{
                    borderLeftColor: primaryColor,
                    backgroundColor: `${primaryColor}08`,
                  }}
                >
                  <p className="text-gray-800 whitespace-pre-line">{section.content}</p>
                </div>
              </section>
            ) : null
          ))}
        </div>
      )}
    </div>
  );
};

export default TemplateCreative;
