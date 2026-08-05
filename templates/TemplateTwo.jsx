'use client';

import React from 'react';

const TemplateTwo = ({ resume }) => {
  if (!resume) {
    return (
      <div className="max-w-3xl mx-auto p-8 bg-white text-gray-800">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Your Name</h1>
          <p className="text-gray-600">Email • Phone • Location</p>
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

  const experienceList = Array.isArray(experience) ? experience : [];
  const educationList = Array.isArray(education) ? education : [];
  const skillsList = Array.isArray(skills) ? skills : [];
  const projectsList = Array.isArray(projects) ? projects : [];
  const certificationsList = Array.isArray(certifications) ? certifications : [];
  const customSectionList = Array.isArray(customSections) ? customSections : [];

  return (
    <div className="max-w-3xl mx-auto p-10 bg-white text-black font-serif leading-relaxed text-[15px]">
      {/* Header */}
      <header className="mb-6 text-center border-b border-gray-400 pb-4">
        <h1 className="text-3xl font-bold tracking-wide uppercase">
          {personalInfo.name || 'Your Name'}
        </h1>
        <p className="mt-2 text-sm text-gray-700">
          {personalInfo.email && <span>{personalInfo.email} | </span>}
          {personalInfo.phone && <span>{personalInfo.phone} | </span>}
          {personalInfo.location && <span>{personalInfo.location} | </span>}
          {personalInfo.linkedin && <span>{personalInfo.linkedin} | </span>}
          {personalInfo.github && <span>{personalInfo.github} | </span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </p>
      </header>

      {/* Professional Summary */}
      {summary && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase border-b border-gray-300 mb-2 text-gray-800">
            Professional Summary
          </h2>
          <p className="text-gray-800">{summary}</p>
        </section>
      )}

      {/* Work Experience */}
        {experienceList.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase border-b border-gray-300 mb-2 text-gray-800">
            Work Experience
          </h2>
            {experienceList.map((job, i) => (
            <div key={i} className="mb-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="min-w-0 flex-1 break-words font-semibold text-base">
                  {job.role} - {job.company}
                </span>
                <span className="flex-shrink-0 whitespace-nowrap text-right italic text-gray-600">
                  {job.start} - {job.end || 'Present'}
                </span>
              </div>
              {job.location && (
                <div className="text-gray-600 text-sm mb-1">{job.location}</div>
              )}
                {(Array.isArray(job.bullets) ? job.bullets : []).length > 0 && (
                <ul className="list-disc ml-5 space-y-1 text-gray-800">
                    {(Array.isArray(job.bullets) ? job.bullets : []).map((b, idx) => (
                      typeof b === 'string' && b.trim() ? <li key={idx}>{b}</li> : null
                    ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Education */}
        {educationList.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase border-b border-gray-300 mb-2 text-gray-800">
            Education
          </h2>
            {educationList.map((edu, i) => (
            <div key={i} className="flex justify-between gap-4 mb-2">
              <span className="min-w-0 flex-1 break-words font-semibold">
                {edu.degree}, {edu.school}
              </span>
              <span className="flex-shrink-0 whitespace-nowrap text-right italic text-gray-600">{edu.year}</span>
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {skillsList.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase border-b border-gray-300 mb-2 text-gray-800">
            Skills
          </h2>
          <p className="text-gray-800">{skillsList.join(' • ')}</p>
        </section>
      )}

      {/* Projects */}
      {projectsList.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase border-b border-gray-300 mb-2 text-gray-800">
            Projects
          </h2>
          {projectsList.map((p, i) => (
            <div key={i} className="mb-3">
              <span className="font-semibold">{p.name}:</span> {p.description}
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {certificationsList.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase border-b border-gray-300 mb-2 text-gray-800">
            Certifications
          </h2>
          <ul className="list-disc ml-5 space-y-1 text-gray-800">
            {certificationsList.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Custom Sections */}
      {customSectionList.length > 0 && (
        <section className="mb-5">
          {customSectionList.map((section, i) => (
            section ? (
              <div key={i} className="mb-4">
              <h2 className="text-lg font-bold uppercase border-b border-gray-300 mb-2 text-gray-800">
                {section.title}
              </h2>
              <p className="text-gray-800 whitespace-pre-line">
                {section.content}
              </p>
            </div>
            ) : null
          ))}
        </section>
      )}
    </div>
  );
};

export default TemplateTwo;
