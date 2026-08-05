'use client';

// Colorful modern template with accent colors
export default function TemplateColorful({ resume }) {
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
    <div className="max-w-4xl mx-auto bg-white text-gray-900 font-sans">
      {/* Colorful Header */}
      <header className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 md:p-10 mb-6 md:mb-8">
        <h1 className="text-4xl font-bold mb-3">
          {personalInfo.name || 'Your Name'}
        </h1>
        <div className="flex flex-wrap gap-4 text-sm">
          {personalInfo.email && <span className="bg-white/20 px-3 py-1 rounded">📧 {personalInfo.email}</span>}
          {personalInfo.phone && <span className="bg-white/20 px-3 py-1 rounded">📞 {personalInfo.phone}</span>}
          {personalInfo.location && <span className="bg-white/20 px-3 py-1 rounded">📍 {personalInfo.location}</span>}
          {personalInfo.linkedin && <span className="bg-white/20 px-3 py-1 rounded">🔗 LinkedIn</span>}
        </div>
      </header>

      <div className="px-4 md:px-10 pb-6 md:pb-10">
        {/* Summary */}
        {summary && (
          <section className="mb-8">
            <h2 className="text-xl font-bold text-purple-600 mb-3 flex items-center">
              <span className="w-1 h-6 bg-purple-600 mr-3"></span>
              About Me
            </h2>
            <p className="text-sm leading-relaxed text-gray-700 pl-4">{summary}</p>
          </section>
        )}

        {/* Experience */}
        {experienceList.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-bold text-blue-600 mb-4 flex items-center">
              <span className="w-1 h-6 bg-blue-600 mr-3"></span>
              Work Experience
            </h2>
            {experienceList.map((exp, idx) => (
              <div key={idx} className="mb-6 pl-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">{exp.role}</h3>
                    <p className="text-sm text-gray-600 font-semibold">{exp.company}</p>
                  </div>
                  <span className="text-xs text-white bg-blue-500 px-3 py-1 rounded-full whitespace-nowrap ml-4">
                    {exp.start} - {exp.end}
                  </span>
                </div>
                {exp.bullets && exp.bullets.length > 0 && (
                  <ul className="space-y-1.5 mt-3">
                    {exp.bullets.map((bullet, bidx) => (
                      <li key={bidx} className="text-sm text-gray-700 pl-4 relative before:content-['●'] before:absolute before:left-0 before:text-purple-500">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-6 md:mb-8">
          {/* Left Column - Education & Certs */}
          <div className="col-span-1 md:col-span-2 space-y-6 md:space-y-8">
            {/* Education */}
            {educationList.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-green-600 mb-4 flex items-center">
                  <span className="w-1 h-6 bg-green-600 mr-3"></span>
                  Education
                </h2>
                {educationList.map((edu, idx) => (
                  <div key={idx} className="mb-4 pl-4">
                    <h3 className="font-bold text-sm text-gray-900">{edu.degree}</h3>
                    <p className="text-sm text-gray-600">{edu.school}</p>
                    <p className="text-xs text-gray-500">
                      {edu.start} - {edu.end}
                    </p>
                  </div>
                ))}
              </section>
            )}

            {/* Projects */}
            {projectsList.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-orange-600 mb-4 flex items-center">
                  <span className="w-1 h-6 bg-orange-600 mr-3"></span>
                  Projects
                </h2>
                {projectsList.map((proj, idx) => (
                  <div key={idx} className="mb-4 pl-4">
                    <h3 className="font-bold text-sm text-gray-900">{proj.name}</h3>
                    <p className="text-sm text-gray-700 mt-1">{proj.description}</p>
                  </div>
                ))}
              </section>
            )}
          </div>

          {/* Right Column - Skills & Certifications */}
          <div className="col-span-1 space-y-6 md:space-y-8">
            {/* Skills */}
            {skillsList.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-pink-600 mb-3">Skills</h2>
                <div className="space-y-2">
                  {skillsList.map((skill, idx) => (
                    <div key={idx} className="bg-gradient-to-r from-pink-50 to-purple-50 px-3 py-2 rounded text-xs font-medium text-gray-800">
                      {skill}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Certifications */}
            {certificationsList.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-teal-600 mb-3">Certifications</h2>
                {certificationsList.map((cert, idx) => (
                  <div key={idx} className="mb-3 bg-teal-50 p-2 rounded">
                    <h3 className="font-semibold text-xs text-gray-900">{cert.name}</h3>
                    <p className="text-xs text-gray-600">{cert.issuer}</p>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>

        {/* Custom Sections */}
        {customSectionList.map((section, idx) => (
          <section key={idx} className="mb-8">
            <h2 className="text-xl font-bold text-indigo-600 mb-3 flex items-center">
              <span className="w-1 h-6 bg-indigo-600 mr-3"></span>
              {section.title}
            </h2>
            <p className="text-sm text-gray-700 pl-4">{section.content}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
