'use client';

// Academic template for researchers and academics
export default function TemplateAcademic({ resume }) {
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
    <div className="max-w-4xl mx-auto p-10 bg-white text-gray-900 font-serif leading-relaxed">
      {/* Header */}
      <header className="text-center mb-10 pb-6 border-b-2 border-gray-800">
        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
          {personalInfo.name || 'Your Name'}
        </h1>
        <div className="text-sm text-gray-600 space-x-3">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>• {personalInfo.phone}</span>}
          {personalInfo.location && <span>• {personalInfo.location}</span>}
        </div>
        {(personalInfo.linkedin || personalInfo.github) && (
          <div className="text-sm text-gray-600 mt-2">
            {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
            {personalInfo.github && <span> • {personalInfo.github}</span>}
          </div>
        )}
      </header>

      {/* Research Interests / Summary */}
      {summary && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">
            Research Interests
          </h2>
          <p className="text-base leading-loose text-justify">{summary}</p>
        </section>
      )}

      {/* Education (Priority in academic CV) */}
      {educationList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">
            Education
          </h2>
          {educationList.map((edu, idx) => (
            <div key={idx} className="mb-6">
              <div className="flex justify-between items-start gap-4">
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-gray-800">{edu.degree}</h3>
                  <p className="text-base text-gray-700 italic">{edu.school}</p>
                  {edu.gpa && <p className="text-sm text-gray-600 mt-1">GPA: {edu.gpa}</p>}
                </div>
                <span className="flex-shrink-0 whitespace-nowrap text-right text-sm text-gray-600">
                  {edu.start} - {edu.end}
                </span>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Research / Professional Experience */}
      {experienceList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">
            Research & Professional Experience
          </h2>
          {experienceList.map((exp, idx) => (
            <div key={idx} className="mb-6">
              <div className="flex justify-between items-start gap-4 mb-2">
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-gray-800">{exp.role}</h3>
                  <p className="text-base text-gray-700 italic">{exp.company}</p>
                </div>
                <span className="flex-shrink-0 whitespace-nowrap text-right text-sm text-gray-600">
                  {exp.start} - {exp.end}
                </span>
              </div>
              {exp.bullets && exp.bullets.length > 0 && (
                <ul className="space-y-2 mt-3 ml-6">
                  {exp.bullets.map((bullet, bidx) => (
                    <li key={bidx} className="text-sm text-gray-700 list-disc leading-relaxed">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Publications / Projects */}
      {projectsList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">
            Publications & Research Projects
          </h2>
          {projectsList.map((proj, idx) => (
            <div key={idx} className="mb-4">
              <h3 className="text-base font-semibold text-gray-800 italic">{proj.name}</h3>
              <p className="text-sm text-gray-700 mt-2 leading-relaxed">{proj.description}</p>
              {proj.technologies && (
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-semibold">Methods/Tools:</span> {proj.technologies}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Skills / Technical Competencies */}
      {skillsList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">
            Technical Skills
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {skillsList.map((skill, idx) => (
              <div key={idx} className="text-sm text-gray-700">
                • {skill}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications / Awards */}
      {certificationsList.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">
            Certifications & Awards
          </h2>
          {certificationsList.map((cert, idx) => (
            <div key={idx} className="mb-3">
              <h3 className="text-base font-semibold text-gray-800">{cert.name}</h3>
              <p className="text-sm text-gray-700">{cert.issuer}</p>
              {cert.date && <p className="text-sm text-gray-600">{cert.date}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Custom Sections */}
      {customSectionList.map((section, idx) => (
        <section key={idx} className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">
            {section.title}
          </h2>
          <p className="text-sm text-gray-700 leading-relaxed">{section.content}</p>
        </section>
      ))}
    </div>
  );
}
