import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, TabStopType, TabStopPosition } from 'docx';
import { saveAs } from 'file-saver';

// Template-specific styling configurations
const TEMPLATE_STYLES = {
  template1: {
    name: 'Professional',
    primaryColor: '2563eb',
    secondaryColor: '4a5568',
    fontFamily: 'Calibri',
    headingStyle: 'border-bottom',
    headerAlignment: AlignmentType.CENTER,
  },
  template2: {
    name: 'Modern Timeline',
    primaryColor: '1e40af',
    secondaryColor: '64748b',
    fontFamily: 'Calibri',
    headingStyle: 'border-bottom',
    headerAlignment: AlignmentType.LEFT,
  },
  minimal: {
    name: 'Minimal',
    primaryColor: '1a202c',
    secondaryColor: '4a5568',
    fontFamily: 'Calibri',
    headingStyle: 'simple',
    headerAlignment: AlignmentType.CENTER,
  },
  creative: {
    name: 'Creative',
    primaryColor: '7c3aed',
    secondaryColor: '64748b',
    fontFamily: 'Calibri',
    headingStyle: 'accent-line',
    headerAlignment: AlignmentType.CENTER,
  },
  modern: {
    name: 'Modern Sidebar',
    primaryColor: '0f766e',
    secondaryColor: '64748b',
    fontFamily: 'Calibri',
    headingStyle: 'border-bottom',
    headerAlignment: AlignmentType.LEFT,
  },
  executive: {
    name: 'Executive',
    primaryColor: '1a202c',
    secondaryColor: '4a5568',
    fontFamily: 'Georgia',
    headingStyle: 'border-bottom-bold',
    headerAlignment: AlignmentType.CENTER,
  },
  tech: {
    name: 'Tech',
    primaryColor: '16a34a',
    secondaryColor: '64748b',
    fontFamily: 'Consolas',
    headingStyle: 'code-style',
    headerAlignment: AlignmentType.LEFT,
  },
  academic: {
    name: 'Academic',
    primaryColor: '1e3a8a',
    secondaryColor: '64748b',
    fontFamily: 'Times New Roman',
    headingStyle: 'border-bottom',
    headerAlignment: AlignmentType.CENTER,
  },
  simple: {
    name: 'Simple',
    primaryColor: '374151',
    secondaryColor: '6b7280',
    fontFamily: 'Arial',
    headingStyle: 'simple',
    headerAlignment: AlignmentType.CENTER,
  },
  colorful: {
    name: 'Colorful',
    primaryColor: 'db2777',
    secondaryColor: '64748b',
    fontFamily: 'Calibri',
    headingStyle: 'accent-box',
    headerAlignment: AlignmentType.CENTER,
  },
};

const DEFAULT_STYLE = TEMPLATE_STYLES.template1;

const getTemplateStyle = (templateId) => TEMPLATE_STYLES[templateId] || DEFAULT_STYLE;

// Helper to create a styled section heading based on template
const createSectionHeading = (title, templateStyle) => {
  const { primaryColor, headingStyle, fontFamily } = templateStyle;

  const baseProps = {
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 24, // 12pt
        color: primaryColor,
        font: fontFamily,
      }),
    ],
  };

  switch (headingStyle) {
    case 'border-bottom':
      return new Paragraph({
        ...baseProps,
        border: {
          bottom: {
            color: primaryColor,
            space: 4,
            value: BorderStyle.SINGLE,
            size: 12,
          },
        },
      });
    case 'border-bottom-bold':
      return new Paragraph({
        ...baseProps,
        border: {
          bottom: {
            color: primaryColor,
            space: 4,
            value: BorderStyle.SINGLE,
            size: 24,
          },
        },
      });
    case 'accent-line':
      return new Paragraph({
        ...baseProps,
        border: {
          bottom: {
            color: primaryColor,
            space: 2,
            value: BorderStyle.SINGLE,
            size: 6,
          },
        },
      });
    case 'accent-box':
      return new Paragraph({
        ...baseProps,
        shading: {
          fill: primaryColor,
          color: 'auto',
        },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            size: 24,
            color: 'ffffff',
            font: fontFamily,
          }),
        ],
      });
    case 'code-style':
      return new Paragraph({
        ...baseProps,
        children: [
          new TextRun({
            text: '// ',
            size: 24,
            color: '64748b',
            font: fontFamily,
          }),
          new TextRun({
            text: title.toLowerCase().replace(/\s+/g, '.'),
            bold: true,
            size: 24,
            color: primaryColor,
            font: fontFamily,
          }),
        ],
      });
    case 'simple':
    default:
      return new Paragraph(baseProps);
  }
};

// Helper to create a styled bullet point
const createBulletPoint = (text, templateStyle, indentLevel = 0) => {
  const { primaryColor, secondaryColor, fontFamily } = templateStyle;

  return new Paragraph({
    bullet: { level: indentLevel },
    spacing: { before: 60, after: 60 },
    indent: { left: 720 + (indentLevel * 360) }, // 0.5 inch base + indent per level
    children: [
      new TextRun({
        text: text.trim(),
        size: 22, // 11pt
        color: '2d3748',
        font: fontFamily,
      }),
    ],
  });
};

// Helper to create experience entry
const createExperienceEntry = (exp, templateStyle) => {
  const { primaryColor, secondaryColor, fontFamily } = templateStyle;
  const children = [];

  // Role and company
  children.push(
    new Paragraph({
      spacing: { before: 120, after: 60 },
      children: [
        new TextRun({
          text: exp.role || 'Role',
          bold: true,
          size: 24,
          color: primaryColor,
          font: fontFamily,
        }),
        new TextRun({
          text: `  |  ${exp.company || 'Company'}`,
          bold: true,
          size: 24,
          color: secondaryColor,
          font: fontFamily,
        }),
        new TextRun({
          text: `\t${exp.start || ''} - ${exp.end || 'Present'}`,
          size: 20,
          color: '718096',
          font: fontFamily,
        }),
      ],
    })
  );

  // Location if present
  if (exp.location) {
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 60 },
        children: [
          new TextRun({
            text: exp.location,
            size: 20,
            color: secondaryColor,
            font: fontFamily,
            italic: true,
          }),
        ],
      })
    );
  }

  // Bullets
  const bullets = Array.isArray(exp.bullets) ? exp.bullets : [];
  bullets.forEach((bullet) => {
    if (bullet && bullet.trim()) {
      children.push(createBulletPoint(bullet, templateStyle));
    }
  });

  return children;
};

// Helper to create project entry
const createProjectEntry = (proj, templateStyle) => {
  const { primaryColor, secondaryColor, fontFamily } = templateStyle;
  const children = [];

  const headerChildren = [
    new TextRun({
      text: proj.name,
      bold: true,
      size: 24,
      color: primaryColor,
      font: fontFamily,
    }),
  ];

  if (proj.technologies) {
    headerChildren.push(
      new TextRun({
        text: `  |  Tech: ${proj.technologies}`,
        size: 20,
        color: secondaryColor,
        font: fontFamily,
        italic: true,
      })
    );
  }

  children.push(
    new Paragraph({
      spacing: { before: 120, after: 60 },
      children: headerChildren,
    })
  );

  if (proj.description) {
    children.push(
      new Paragraph({
        spacing: { before: 40, after: 80 },
        children: [
          new TextRun({
            text: proj.description.trim(),
            size: 22,
            color: '2d3748',
            font: fontFamily,
          }),
        ],
      })
    );
  }

  return children;
};

// Helper to create education entry
const createEducationEntry = (edu, templateStyle) => {
  const { primaryColor, secondaryColor, fontFamily } = templateStyle;

  return new Paragraph({
    spacing: { before: 100, after: 60 },
    children: [
      new TextRun({
        text: `${edu.degree || 'Degree'}`,
        bold: true,
        size: 24,
        color: primaryColor,
        font: fontFamily,
      }),
      new TextRun({
        text: `, ${edu.school || 'Institution'}`,
        size: 24,
        color: secondaryColor,
        font: fontFamily,
      }),
      new TextRun({
        text: `\t${edu.year || ''}`,
        size: 20,
        color: '718096',
        font: fontFamily,
      }),
    ],
  });
};

// Helper to create certification entry
const createCertificationEntry = (cert, templateStyle) => {
  const { primaryColor, secondaryColor, fontFamily } = templateStyle;
  let certText = '';

  if (typeof cert === 'string') {
    certText = cert;
  } else if (cert && typeof cert === 'object') {
    certText = cert.name || '';
    if (cert.issuer) certText += ` - ${cert.issuer}`;
  }

  if (!certText) return null;

  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 60, after: 60 },
    indent: { left: 720 },
    children: [
      new TextRun({
        text: certText,
        size: 22,
        color: '2d3748',
        font: fontFamily,
      }),
    ],
  });
};

// Generates Word document children directly from structured resumeData with template styling
export function generateDocxFromData(resumeData, fileName = 'resume', templateId = 'template1') {
  const children = [];
  const templateStyle = getTemplateStyle(templateId);
  const { primaryColor, secondaryColor, fontFamily, headerAlignment } = templateStyle;

  const {
    personalInfo = {},
    summary = '',
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    customSections = [],
  } = resumeData;

  // 1. Header (Personal Info)
  if (personalInfo.name) {
    children.push(
      new Paragraph({
        alignment: headerAlignment,
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: personalInfo.name,
            bold: true,
            size: 36, // 18pt
            color: primaryColor,
            font: fontFamily,
          }),
        ],
      })
    );
  }

  const contactDetails = [];
  if (personalInfo.email) contactDetails.push(personalInfo.email);
  if (personalInfo.phone) contactDetails.push(personalInfo.phone);
  if (personalInfo.location) contactDetails.push(personalInfo.location);

  if (contactDetails.length > 0) {
    children.push(
      new Paragraph({
        alignment: headerAlignment,
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: contactDetails.join('   |   '),
            size: 20, // 10pt
            color: secondaryColor,
            font: fontFamily,
          }),
        ],
      })
    );
  }

  const socialLinks = [];
  if (personalInfo.linkedin) socialLinks.push(`LinkedIn: ${personalInfo.linkedin}`);
  if (personalInfo.github) socialLinks.push(`GitHub: ${personalInfo.github}`);
  if (personalInfo.portfolio) socialLinks.push(`Portfolio: ${personalInfo.portfolio}`);

  if (socialLinks.length > 0) {
    children.push(
      new Paragraph({
        alignment: headerAlignment,
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: socialLinks.join('   |   '),
            size: 18, // 9pt
            color: secondaryColor,
            font: fontFamily,
          }),
        ],
      })
    );
  }

  // Add a horizontal rule after header for some templates
  if (['template1', 'executive', 'academic'].includes(templateId)) {
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 120 },
        border: {
          bottom: {
            color: primaryColor,
            space: 1,
            value: BorderStyle.SINGLE,
            size: 12,
          },
        },
        children: [new TextRun({ text: '', size: 1 })],
      })
    );
  }

  // 2. Summary
  if (summary && summary.trim()) {
    children.push(createSectionHeading('Professional Summary', templateStyle));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: summary.trim(),
            size: 22, // 11pt
            color: '2d3748',
            font: fontFamily,
          }),
        ],
      })
    );
  }

  // 3. Work Experience
  const expList = Array.isArray(experience) ? experience : [];
  if (expList.length > 0) {
    children.push(createSectionHeading('Work Experience', templateStyle));
    expList.forEach((exp) => {
      if (!exp.role && !exp.company) return;
      children.push(...createExperienceEntry(exp, templateStyle));
    });
  }

  // 4. Projects
  const projList = Array.isArray(projects) ? projects : [];
  if (projList.length > 0) {
    children.push(createSectionHeading('Projects', templateStyle));
    projList.forEach((proj) => {
      if (!proj.name) return;
      children.push(...createProjectEntry(proj, templateStyle));
    });
  }

  // 5. Skills
  const skillsList = Array.isArray(skills) ? skills : [];
  if (skillsList.length > 0) {
    children.push(createSectionHeading('Skills', templateStyle));

    // For tech template, use badge-style skills
    if (templateId === 'tech') {
      skillsList.forEach((skill, idx) => {
        children.push(
          new Paragraph({
            spacing: { before: 40, after: 40 },
            children: [
              new TextRun({
                text: `  ${skill}  `,
                size: 20,
                color: 'ffffff',
                font: fontFamily,
                bold: true,
              }),
            ],
            shading: {
              fill: primaryColor,
              color: 'auto',
            },
          })
        );
      });
    } else {
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: skillsList.join('  •  '),
              size: 22,
              color: '2d3748',
              font: fontFamily,
            }),
          ],
        })
      );
    }
  }

  // 6. Education
  const eduList = Array.isArray(education) ? education : [];
  if (eduList.length > 0) {
    children.push(createSectionHeading('Education', templateStyle));
    eduList.forEach((edu) => {
      if (!edu.degree && !edu.school) return;
      children.push(createEducationEntry(edu, templateStyle));
    });
  }

  // 7. Certifications
  const certList = Array.isArray(certifications) ? certifications : [];
  if (certList.length > 0) {
    children.push(createSectionHeading('Certifications', templateStyle));
    certList.forEach((cert) => {
      const certEntry = createCertificationEntry(cert, templateStyle);
      if (certEntry) children.push(certEntry);
    });
  }

  // 8. Custom Sections
  const customList = Array.isArray(customSections) ? customSections : [];
  customList.forEach((section) => {
    if (!section || !section.title || !section.content) return;

    children.push(createSectionHeading(section.title, templateStyle));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: section.content,
            size: 22,
            color: '2d3748',
            font: fontFamily,
          }),
        ],
      })
    );
  });

  return children;
}

export async function exportToWordFromNode(node, fileName = 'resume', options = {}) {
  const resumeData = options.resumeData;
  const templateId = options.templateId || 'template1';

  if (!resumeData) {
    console.warn('Word export: No resumeData provided. Attempting legacy node fallback.');
    alert('Word export error: Missing structured resume data.');
    return;
  }

  const children = generateDocxFromData(resumeData, fileName, templateId);

  // Create document with proper page settings (1-inch standard margins) and metadata
  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: 1440,    // 1 inch = 1440 twips
            right: 1440,  // 1 inch
            bottom: 1440, // 1 inch
            left: 1440    // 1 inch
          }
        }
      },
      children
    }],
    creator: 'ATS Resume Builder',
    description: 'Professional resume created with ATS Resume Builder',
    title: fileName,
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${fileName}.docx`);
}
