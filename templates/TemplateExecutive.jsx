'use client';

// Executive template with bold design
export default function TemplateExecutive({ resume }) {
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
    <div className="max-w-4xl mx-auto bg-white text-gray-900 font-serif">
      {/* Header with dark background */}
      <header className="bg-slate-900 text-white p-10 mb-8">
        <h1 className="text-4xl font-bold mb-3">
          {personalInfo.name || 'Your Name'}
        </h1>
        <div className="flex flex-wrap gap-4 text-sm text-slate-300">
          {personalInfo.email && <span>📧 {personalInfo.email}</span>}
          {personalInfo.phone && <span>📞 {personalInfo.phone}</span>}
          {personalInfo.location && <span>📍 {personalInfo.location}</span>}
          {personalInfo.linkedin && <span>🔗 {personalInfo.linkedin}</span>}
        </div>
      </header>

      <div className="px-10 pb-10">
        {/* Executive Summary */}
        {summary && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-4 uppercase tracking-wide">
              Executive Summary
            </h2>
            <p className="text-base leading-relaxed text-gray-700 border-l-4 border-slate-900 pl-4">
              {summary}
            </p>
          </section>
        )}

        {/* Professional Experience */}
        {experienceList.length > 0 && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 uppercase tracking-wide">
              Professional Experience
            </h2>
            {experienceList.map((exp, idx) => (
              <div key={idx} className="mb-6 border-l-4 border-slate-300 pl-6">
                <div className="flex justify-between items-start gap-4 mb-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xl font-bold text-slate-800">{exp.role}</h3>
                    <p className="text-base text-slate-600 font-semibold">{exp.company}</p>
                  </div>
                  <span className="flex-shrink-0 whitespace-nowrap text-right text-sm text-slate-500">
                    {exp.start} - {exp.end}
                  </span>
                </div>
                {exp.bullets && exp.bullets.length > 0 && (
                  <ul className="space-y-2 mt-3">
                    {exp.bullets.map((bullet, bidx) => (
                      <li key={bidx} className="text-sm text-gray-700 pl-4 relative before:content-['▸'] before:absolute before:left-0 before:text-slate-900 before:font-bold">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Education & Certifications Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-10">
          {/* Education */}
          {educationList.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 uppercase tracking-wide">
                Education
              </h2>
              {educationList.map((edu, idx) => (
                <div key={idx} className="mb-4">
                  <h3 className="font-bold text-base text-slate-800">{edu.degree}</h3>
                  <p className="text-sm text-slate-600">{edu.school}</p>
                  <p className="text-sm text-slate-500">
                    {edu.start} - {edu.end}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* Certifications */}
          {certificationsList.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 uppercase tracking-wide">
                Certifications
              </h2>
              {certificationsList.map((cert, idx) => (
                <div key={idx} className="mb-3">
                  <h3 className="font-semibold text-sm text-slate-800">{cert.name}</h3>
                  <p className="text-sm text-slate-600">{cert.issuer}</p>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Core Competencies (Skills) */}
        {skillsList.length > 0 && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-4 uppercase tracking-wide">
              Core Competencies
            </h2>
            <div className="flex flex-wrap gap-2">
              {skillsList.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-4 py-2 bg-slate-100 text-slate-800 text-sm font-semibold rounded"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projectsList.length > 0 && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-4 uppercase tracking-wide">
              Key Projects
            </h2>
            {projectsList.map((proj, idx) => (
              <div key={idx} className="mb-4">
                <h3 className="text-base font-bold text-slate-800">{proj.name}</h3>
                <p className="text-sm text-gray-700 mt-1">{proj.description}</p>
              </div>
            ))}
          </section>
        )}

        {/* Custom Sections */}
        {customSectionList.map((section, idx) => (
          <section key={idx} className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-4 uppercase tracking-wide">
              {section.title}
            </h2>
            <p className="text-sm text-gray-700">{section.content}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
