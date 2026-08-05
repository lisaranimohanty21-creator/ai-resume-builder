'use client';

// Modern template with sidebar layout
export default function TemplateModern({ resume }) {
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
    <div className="flex flex-col md:flex-row max-w-4xl mx-auto bg-white text-gray-900 font-sans text-[14px]">
      {/* Sidebar */}
      <aside className="w-full md:w-1/3 bg-slate-50 p-4 md:p-8">
        {/* Profile */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">
            {personalInfo.name || 'Your Name'}
          </h1>
          <div className="text-sm text-slate-600 mb-4">
            {personalInfo.email && <div>{personalInfo.email}</div>}
            {personalInfo.phone && <div>{personalInfo.phone}</div>}
            {personalInfo.location && <div>{personalInfo.location}</div>}
          </div>
          {personalInfo.linkedin && (
            <div className="text-xs text-blue-600 mb-1">🔗 {personalInfo.linkedin}</div>
          )}
          {personalInfo.github && (
            <div className="text-xs text-blue-600">💻 {personalInfo.github}</div>
          )}
        </div>

        {/* Skills */}
        {skillsList.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-3 pb-1 border-b-2 border-slate-300">
              Skills
            </h2>
            <div className="space-y-1">
              {skillsList.map((skill, idx) => (
                <div key={idx} className="text-sm text-slate-700">
                  • {skill}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {educationList.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-3 pb-1 border-b-2 border-slate-300">
              Education
            </h2>
            {educationList.map((edu, idx) => (
              <div key={idx} className="mb-4">
                <div className="font-semibold text-sm text-slate-800">{edu.degree}</div>
                <div className="text-xs text-slate-600">{edu.school}</div>
                <div className="text-xs text-slate-500">
                  {edu.start} - {edu.end}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {certificationsList.length > 0 && (
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-3 pb-1 border-b-2 border-slate-300">
              Certifications
            </h2>
            {certificationsList.map((cert, idx) => (
              <div key={idx} className="mb-2 text-sm text-slate-700">
                <div className="font-semibold">{cert.name}</div>
                <div className="text-xs text-slate-600">{cert.issuer}</div>
              </div>
            ))}
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8">
        {/* Summary */}
        {summary && (
          <section className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 mb-3 pb-1 border-b-2 border-blue-500">
              Professional Summary
            </h2>
            <p className="text-slate-700 leading-relaxed">{summary}</p>
          </section>
        )}

        {/* Experience */}
        {experienceList.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-1 border-b-2 border-blue-500">
              Work Experience
            </h2>
            {experienceList.map((exp, idx) => (
              <div key={idx} className="mb-6">
                <div className="flex justify-between items-baseline gap-4 mb-1">
                  <h3 className="min-w-0 flex-1 break-words text-base font-bold text-slate-800">{exp.role}</h3>
                  <span className="flex-shrink-0 whitespace-nowrap text-right text-xs text-slate-500">
                    {exp.start} - {exp.end}
                  </span>
                </div>
                <div className="text-sm text-slate-600 mb-2">{exp.company}</div>
                {exp.bullets && exp.bullets.length > 0 && (
                  <ul className="space-y-1 ml-4">
                    {exp.bullets.map((bullet, bidx) => (
                      <li key={bidx} className="text-sm text-slate-700 list-disc">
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
            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-1 border-b-2 border-blue-500">
              Projects
            </h2>
            {projectsList.map((proj, idx) => (
              <div key={idx} className="mb-4">
                <h3 className="text-base font-bold text-slate-800">{proj.name}</h3>
                <p className="text-sm text-slate-700 mt-1">{proj.description}</p>
                {proj.technologies && (
                  <p className="text-xs text-slate-500 mt-1">
                    Tech: {proj.technologies}
                  </p>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Custom Sections */}
        {customSectionList.map((section, idx) => (
          <section key={idx} className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 mb-3 pb-1 border-b-2 border-blue-500">
              {section.title}
            </h2>
            <p className="text-sm text-slate-700">{section.content}</p>
          </section>
        ))}
      </main>
    </div>
  );
}
