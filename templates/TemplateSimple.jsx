'use client';

// Simple clean template
export default function TemplateSimple({ resume }) {
  if (!resume) return <div>No resume data</div>;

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
    <div className="max-w-3xl mx-auto p-12 bg-white text-gray-900 font-sans text-[15px]">
      {/* Header */}
      <header className="mb-10">
        <h1 className="text-4xl font-light text-gray-900 mb-3">
          {personalInfo.name || 'Your Name'}
        </h1>
        <p className="text-sm text-gray-600">
          {[personalInfo.email, personalInfo.phone, personalInfo.location, personalInfo.linkedin]
            .filter(Boolean)
            .join(' • ')}
        </p>
      </header>

      {/* Summary */}
      {summary && (
        <section className="mb-10">
          <p className="text-base leading-relaxed text-gray-700">{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experienceList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Experience</h2>
          {experienceList.map((exp, idx) => (
            <div key={idx} className="mb-6">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-semibold text-base text-gray-900">{exp.role}</h3>
                <span className="text-sm text-gray-500">
                  {exp.start} - {exp.end}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{exp.company}</p>
              {exp.bullets && exp.bullets.length > 0 && (
                <ul className="space-y-1.5">
                  {exp.bullets.map((bullet, bidx) => (
                    <li key={bidx} className="text-sm text-gray-700 pl-4 relative before:content-['—'] before:absolute before:left-0 before:text-gray-400">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {educationList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Education</h2>
          {educationList.map((edu, idx) => (
            <div key={idx} className="mb-4">
              <div className="flex justify-between items-baseline">
                <h3 className="font-semibold text-base text-gray-900">{edu.degree}</h3>
                <span className="text-sm text-gray-500">
                  {edu.start} - {edu.end}
                </span>
              </div>
              <p className="text-sm text-gray-600">{edu.school}</p>
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {skillsList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Skills</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            {skillsList.join(' • ')}
          </p>
        </section>
      )}

      {/* Projects */}
      {projectsList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Projects</h2>
          {projectsList.map((proj, idx) => (
            <div key={idx} className="mb-4">
              <h3 className="font-semibold text-base text-gray-900">{proj.name}</h3>
              <p className="text-sm text-gray-700 mt-1">{proj.description}</p>
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {certificationsList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Certifications</h2>
          {certificationsList.map((cert, idx) => (
            <div key={idx} className="mb-3">
              <h3 className="font-semibold text-sm text-gray-900">{cert.name}</h3>
              <p className="text-sm text-gray-600">{cert.issuer}</p>
            </div>
          ))}
        </section>
      )}

      {/* Custom Sections */}
      {customSectionList.map((section, idx) => (
        <section key={idx} className="mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">{section.title}</h2>
          <p className="text-sm text-gray-700">{section.content}</p>
        </section>
      ))}
    </div>
  );
}
