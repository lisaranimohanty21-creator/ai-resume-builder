'use client';

// Tech-focused template with monospace accents
export default function TemplateTech({ resume }) {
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
    <div className="max-w-4xl mx-auto p-8 bg-white text-gray-900 font-mono text-[13px]">
      {/* Header */}
      <header className="mb-8 pb-4 border-b-2 border-green-500">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          <span className="text-green-600">$</span> {personalInfo.name || 'Your Name'}
        </h1>
        <div className="flex flex-wrap gap-3 text-xs text-gray-600">
          {personalInfo.email && <span className="bg-gray-100 px-2 py-1 rounded">📧 {personalInfo.email}</span>}
          {personalInfo.phone && <span className="bg-gray-100 px-2 py-1 rounded">📱 {personalInfo.phone}</span>}
          {personalInfo.github && <span className="bg-gray-100 px-2 py-1 rounded">💻 {personalInfo.github}</span>}
          {personalInfo.linkedin && <span className="bg-gray-100 px-2 py-1 rounded">🔗 {personalInfo.linkedin}</span>}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className="mb-8">
          <h2 className="text-base font-bold text-green-600 mb-3">
            <span className="text-gray-400">{'// '}</span>about.me
          </h2>
          <p className="text-sm leading-relaxed bg-gray-50 p-4 rounded border-l-4 border-green-500">
            {summary}
          </p>
        </section>
      )}

      {/* Skills */}
      {skillsList.length > 0 && (
        <section className="mb-8">
          <h2 className="text-base font-bold text-green-600 mb-3">
            <span className="text-gray-400">{'// '}</span>technical.skills
          </h2>
          <div className="bg-gray-50 p-4 rounded border-l-4 border-green-500">
            <div className="flex flex-wrap gap-2">
              {skillsList.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-white border border-gray-300 text-xs rounded-md hover:border-green-500 transition-colors"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Experience */}
      {experienceList.length > 0 && (
        <section className="mb-8">
          <h2 className="text-base font-bold text-green-600 mb-3">
            <span className="text-gray-400">{'// '}</span>work.experience
          </h2>
          {experienceList.map((exp, idx) => (
            <div key={idx} className="mb-6 bg-gray-50 p-4 rounded border-l-4 border-gray-300">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    <span className="text-green-600">{'>'}</span> {exp.role}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    <span className="text-gray-400">at</span> {exp.company}
                  </p>
                </div>
                <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
                  {exp.start} - {exp.end}
                </span>
              </div>
              {exp.bullets && exp.bullets.length > 0 && (
                <ul className="space-y-1 mt-3">
                  {exp.bullets.map((bullet, bidx) => (
                    <li key={bidx} className="text-xs text-gray-700 pl-4 relative before:content-['›'] before:absolute before:left-0 before:text-green-600 before:font-bold">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Projects */}
      {projectsList.length > 0 && (
        <section className="mb-8">
          <h2 className="text-base font-bold text-green-600 mb-3">
            <span className="text-gray-400">{'// '}</span>projects
          </h2>
          {projectsList.map((proj, idx) => (
            <div key={idx} className="mb-4 bg-gray-50 p-4 rounded border-l-4 border-blue-400">
              <h3 className="text-sm font-bold text-gray-900">
                <span className="text-blue-600">{'>'}</span> {proj.name}
              </h3>
              <p className="text-xs text-gray-700 mt-2">{proj.description}</p>
              {proj.technologies && (
                <p className="text-xs text-gray-500 mt-2">
                  <span className="text-gray-400">stack:</span> {proj.technologies}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Education & Certifications */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
        {educationList.length > 0 && (
          <section>
            <h2 className="text-base font-bold text-green-600 mb-3">
              <span className="text-gray-400">{'// '}</span>education
            </h2>
            {educationList.map((edu, idx) => (
              <div key={idx} className="mb-3 bg-gray-50 p-3 rounded text-xs">
                <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                <p className="text-gray-600 mt-1">{edu.school}</p>
                <p className="text-gray-500 text-[11px] mt-1">
                  {edu.start} - {edu.end}
                </p>
              </div>
            ))}
          </section>
        )}

        {certificationsList.length > 0 && (
          <section>
            <h2 className="text-base font-bold text-green-600 mb-3">
              <span className="text-gray-400">{'// '}</span>certifications
            </h2>
            {certificationsList.map((cert, idx) => (
              <div key={idx} className="mb-3 bg-gray-50 p-3 rounded text-xs">
                <h3 className="font-bold text-gray-900">{cert.name}</h3>
                <p className="text-gray-600 mt-1">{cert.issuer}</p>
              </div>
            ))}
          </section>
        )}
      </div>

      {/* Custom Sections */}
      {customSectionList.map((section, idx) => (
        <section key={idx} className="mb-8">
          <h2 className="text-base font-bold text-green-600 mb-3">
            <span className="text-gray-400">{'// '}</span>{section.title.toLowerCase().replace(/\s+/g, '.')}
          </h2>
          <p className="text-xs text-gray-700 bg-gray-50 p-4 rounded border-l-4 border-green-500">
            {section.content}
          </p>
        </section>
      ))}
    </div>
  );
}
