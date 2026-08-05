'use client';

import React from 'react';

const TemplateThree = ({ resume }) => {
  if (!resume) {
    return (
      <div className="max-w-3xl mx-auto p-8 bg-white text-gray-900">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold">Your Name</h1>
          <p className="text-gray-600">Email • Phone • Location</p>
        </div>
      </div>
    );
  }

  const {
    personalInfo,
    summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    customSections
  } = resume;

  return (
    <div className="max-w-3xl mx-auto bg-white text-gray-900 font-sans leading-relaxed text-[15px] p-8">
      {/* Header */}
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold tracking-wide">{personalInfo.name}</h1>
        <div className="mt-2 flex flex-wrap justify-center gap-4 text-gray-700 text-sm">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
          {personalInfo.github && <span>{personalInfo.github}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className="mb-5">
          <h2 className="bg-gray-100 text-gray-800 font-bold uppercase px-2 py-1 mb-2 text-sm tracking-wide">
            Summary
          </h2>
          <p>{summary}</p>
        </section>
      )}

      {/* Work Experience */}
      {experience?.length > 0 && (
        <section className="mb-5">
          <h2 className="bg-gray-100 text-gray-800 font-bold uppercase px-2 py-1 mb-2 text-sm tracking-wide">
            Work Experience
          </h2>
          {experience.map((job, i) => (
            <div key={i} className="mb-4">
              <div className="flex justify-between">
                <span className="font-semibold">
                  {job.role} | {job.company}
                </span>
                <span className="italic text-gray-600 text-sm">
                  {job.start} - {job.end || 'Present'}
                </span>
              </div>
              {job.location && (
                <div className="text-gray-600 text-sm">{job.location}</div>
              )}
              {job.bullets?.length > 0 && (
                <ul className="list-disc ml-5 mt-1 space-y-1">
                  {job.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {education?.length > 0 && (
        <section className="mb-5">
          <h2 className="bg-gray-100 text-gray-800 font-bold uppercase px-2 py-1 mb-2 text-sm tracking-wide">
            Education
          </h2>
          {education.map((edu, i) => (
            <div key={i} className="flex justify-between mb-2">
              <span className="font-semibold">
                {edu.degree}, {edu.school}
              </span>
              <span className="italic text-gray-600 text-sm">{edu.year}</span>
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {skills?.length > 0 && (
        <section className="mb-5">
          <h2 className="bg-gray-100 text-gray-800 font-bold uppercase px-2 py-1 mb-2 text-sm tracking-wide">
            Skills
          </h2>
          <p>{skills.join(' • ')}</p>
        </section>
      )}

      {/* Projects */}
      {projects?.length > 0 && (
        <section className="mb-5">
          <h2 className="bg-gray-100 text-gray-800 font-bold uppercase px-2 py-1 mb-2 text-sm tracking-wide">
            Projects
          </h2>
          {projects.map((p, i) => (
            <div key={i} className="mb-3">
              <span className="font-semibold">{p.name}:</span> {p.description}
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {certifications?.length > 0 && (
        <section className="mb-5">
          <h2 className="bg-gray-100 text-gray-800 font-bold uppercase px-2 py-1 mb-2 text-sm tracking-wide">
            Certifications
          </h2>
          <ul className="list-disc ml-5 space-y-1">
            {certifications.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Custom Sections */}
      {customSections?.length > 0 && (
        <section className="mb-5">
          {customSections.map((section, i) => (
            <div key={i} className="mb-4">
              <h2 className="bg-gray-100 text-gray-800 font-bold uppercase px-2 py-1 mb-2 text-sm tracking-wide">
                {section.title}
              </h2>
              <p className="whitespace-pre-line">{section.content}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};

export default TemplateThree;
