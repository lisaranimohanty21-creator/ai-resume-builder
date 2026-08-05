'use client';



export default function TemplateATSStyled({ resume }) {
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
    <div className="max-w-3xl mx-auto p-10 bg-white text-gray-900 font-sans leading-relaxed text-[15px]">
      {/* Header */}
      <header className="mb-8 text-center border-b border-gray-300 pb-4">
        <h1 className="text-3xl font-bold tracking-wide">
          {personalInfo.name || 'Your Name'}
        </h1>
        <p className="mt-2 text-sm text-gray-700">
          {personalInfo.email && <span>{personalInfo.email} | </span>}
          {personalInfo.phone && <span>{personalInfo.phone} | </span>}
          {personalInfo.linkedin && <span>{personalInfo.linkedin} | </span>}
          {personalInfo.github && <span>{personalInfo.github}</span>}
        </p>
      </header>

      {/* Professional Summary */}
      {summary && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-wide text-gray-800 border-b border-gray-300 mb-2">Professional Summary</h2>
          <p>{summary}</p>
        </section>
      )}

      {/* Work Experience */}
      {experienceList.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-wide text-gray-800 border-b border-gray-300 mb-2">Work Experience</h2>
          {experienceList.map((exp, index) => (
            <div key={index} className="mb-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="min-w-0 flex-1 font-semibold text-base break-words">{exp.role}, {exp.company}</span>
                <span className="flex-shrink-0 whitespace-nowrap italic text-gray-600 text-right">{exp.start} - {exp.end || 'Present'}</span>
              </div>
              <ul className="list-disc list-outside ml-6 mt-1 space-y-1">
                {(Array.isArray(exp.bullets) ? exp.bullets : []).map((bullet, i) => (
                  typeof bullet === 'string' && bullet.trim() ? <li key={i}>{bullet}</li> : null
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {educationList.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-wide text-gray-800 border-b border-gray-300 mb-2">Education</h2>
          {educationList.map((edu, index) => (
            <div key={index} className="flex justify-between gap-4 mb-2">
              <span className="min-w-0 flex-1 break-words">
                <span className="font-semibold">{edu.degree}</span>, {edu.school}
              </span>
              <span className="flex-shrink-0 whitespace-nowrap italic text-gray-600 text-right">{edu.year}</span>
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {skillsList.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-wide text-gray-800 border-b border-gray-300 mb-2">Skills</h2>
          <p>{skillsList.join(' • ')}</p>
        </section>
      )}

      {/* Projects */}
      {projectsList.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-wide text-gray-800 border-b border-gray-300 mb-2">Projects</h2>
          {projectsList.map((project, index) => (
            <div key={index} className="mb-2">
              <span className="font-semibold">{project.name}:</span> {project.description}
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {certificationsList.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-wide text-gray-800 border-b border-gray-300 mb-2">Certifications</h2>
          <ul className="list-disc list-outside ml-6">
            {certificationsList.map((cert, i) => (
              <li key={i}>{cert}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Custom Sections */}
      {customSectionList.map((section, i) => (
        section && section.title && section.content ? (
          <section key={i} className="mb-6">
            <h2 className="text-lg font-bold uppercase tracking-wide text-gray-800 border-b border-gray-300 mb-2">{section.title}</h2>
            <p>{section.content}</p>
          </section>
        ) : null
      ))}
    </div>
  );
}
