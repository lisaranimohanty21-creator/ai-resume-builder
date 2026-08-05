// Enhanced AI features with caching and advanced content generation
import axios from 'axios';

const GEMINI_PROXY = '/api/generate';
const CACHE_KEY_PREFIX = 'ai-cache-';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

const joinNonEmpty = (values, separator = ' ') => values.filter(Boolean).join(separator).trim();

const buildFallbackSummary = ({ personalInfo = {}, experience = [], skills = [], targetJob, industry }) => {
  const name = personalInfo.name || 'Professional';
  const roleText = targetJob || (experience[0]?.role || 'target role');
  const industryText = industry || 'the industry';
  const experienceText = experience[0]
    ? `${experience[0].role || 'a role'} at ${experience[0].company || 'a company'}`
    : 'relevant experience';
  const skillText = skills.slice(0, 4).join(', ');

  return joinNonEmpty([
    `${name} is a results-driven professional targeting ${roleText} opportunities in ${industryText}.`,
    `Brings experience in ${experienceText} with a focus on delivering measurable outcomes and practical execution.`,
    skillText ? `Core strengths include ${skillText}.` : '',
  ], ' ');
};

const buildFallbackBullets = ({ role, company, responsibilities, achievements, metrics }) => {
  const detail = joinNonEmpty([responsibilities, achievements, metrics], ', ');
  return [
    `Led ${role} initiatives at ${company} with a focus on measurable business impact.`,
    detail ? `Applied hands-on experience in ${detail} to improve delivery quality and team efficiency.` : `Applied hands-on experience to improve delivery quality and team efficiency.`,
    `Collaborated with cross-functional stakeholders to support timely execution and consistent results.`,
    `Identified opportunities to streamline workflows and strengthen overall performance.`,
  ];
};

const buildFallbackSkills = ({ experience = [], targetRole, industry }) => {
  const roleText = targetRole || experience[0]?.role || 'professional';
  const industryText = industry || 'general';
  return {
    technical: [
      'Problem Solving',
      'Data Analysis',
      'Project Coordination',
      'Process Improvement',
      'Documentation',
      roleText,
    ].slice(0, 8),
    soft: ['Communication', 'Teamwork', 'Adaptability', 'Time Management'],
    industry: [industryText, 'Stakeholder Management', 'Workflow Optimization', 'Quality Assurance'],
    tools: ['Microsoft Office', 'Google Workspace', 'Jira', 'Excel'],
  };
};

// Cache management
const getCachedResponse = (key) => {
  if (typeof window === 'undefined') return null;
  
  const cached = localStorage.getItem(`${CACHE_KEY_PREFIX}${key}`);
  if (!cached) return null;
  
  const { data, timestamp } = JSON.parse(cached);
  if (Date.now() - timestamp > CACHE_DURATION) {
    localStorage.removeItem(`${CACHE_KEY_PREFIX}${key}`);
    return null;
  }
  
  return data;
};

const setCachedResponse = (key, data) => {
  if (typeof window === 'undefined') return;
  
  const cacheData = {
    data,
    timestamp: Date.now()
  };
  
  localStorage.setItem(`${CACHE_KEY_PREFIX}${key}`, JSON.stringify(cacheData));
};

// Enhanced summary generation with job targeting
export const generateTargetedSummary = async ({ personalInfo, experience, skills, targetJob, industry }) => {
  const cacheKey = `summary-${JSON.stringify({ personalInfo, experience, skills, targetJob, industry })}`;
  const cached = getCachedResponse(cacheKey);
  
  if (cached) return cached;
  
  if (!personalInfo.name || experience.length === 0) {
    throw new Error('Please add your name and at least one work experience to generate a summary.');
  }
  
  const prompt = `Write a professional, ATS-optimized resume summary targeting a ${targetJob || 'professional'} role in ${industry || 'technology'}. 

Profile:
- Name: ${personalInfo.name}
- Experience: ${experience.map(exp => `${exp.role} at ${exp.company} (${exp.start}-${exp.end || 'Present'})`).join(', ')}
- Key Skills: ${skills.slice(0, 10).join(', ')}
- Target Role: ${targetJob || 'Not specified'}
- Industry: ${industry || 'Not specified'}

Requirements:
- 3-4 sentences, professional tone
- Include quantifiable achievements if available
- Use industry keywords for ATS optimization
- Highlight most relevant skills and experience
- Make it compelling and results-focused

Return only the summary text.`;

  try {
    const response = await axios.post(GEMINI_PROXY, { prompt });
    const result = response.data?.text?.trim() || '';
    
    if (!result) throw new Error('Empty AI response');
    
    setCachedResponse(cacheKey, result);
    return result;
  } catch (error) {
    console.warn('Falling back to local summary generation:', error?.response?.status || error?.message || error);
    return buildFallbackSummary({ personalInfo, experience, skills, targetJob, industry });
  }
};

// Client-side fallback resume parsing (used when the server-side /api/parse-resume call fails)
export const parseResumeWithAI = async (rawText) => {
  if (!rawText || typeof rawText !== 'string' || rawText.trim().length === 0) {
    throw new Error('No resume text to parse.');
  }

  const prompt = `You are an expert ATS resume parser. Your task is to analyze the unstructured text from a resume and extract it into a structured JSON object.
Ensure that dates are extracted correctly, multiple experiences and education entries are split, and skills are categorized.

Respond ONLY with a valid JSON object matching the following schema. Do not include markdown code block formatting (like \`\`\`json) or any conversational text.

Schema:
{
  "personalInfo": {
    "name": "Full Name",
    "email": "Email address",
    "phone": "Phone number",
    "location": "Location (City, Country or City, State)",
    "linkedin": "LinkedIn profile URL or handle",
    "github": "GitHub profile URL or handle"
  },
  "summary": "A professional summary (3-4 sentences long)",
  "experience": [
    {
      "role": "Job Title/Role",
      "company": "Company Name",
      "location": "Location (optional)",
      "start": "Start Date (e.g. Month Year or Year)",
      "end": "End Date (e.g. Month Year, Year, or Present)",
      "bullets": [
        "Quantified achievement bullet point 1",
        "Quantified achievement bullet point 2"
      ]
    }
  ],
  "education": [
    {
      "degree": "Degree and Field of Study",
      "school": "University/School Name",
      "location": "Location (optional)",
      "start": "Start Date/Year (optional)",
      "end": "End Date/Year (e.g. 2024)"
    }
  ],
  "skills": [
    "Skill 1",
    "Skill 2"
  ],
  "projects": [
    {
      "name": "Project Name",
      "description": "Brief description of the project and achievements",
      "technologies": "Comma-separated list of technologies used"
    }
  ],
  "certifications": [
    "Certification Name 1"
  ]
}

If a section is completely missing, return an empty array for that section.
Here is the unstructured raw resume text:
---
${rawText}
---`;

  const response = await axios.post(GEMINI_PROXY, { prompt });
  let text = response.data?.text?.trim() || '';

  text = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();

  if (!text) throw new Error('Empty AI response');

  return JSON.parse(text);
};

// Enhanced bullet point generation with metrics
export const generateQuantifiedBulletPoints = async ({ role, company, responsibilities, achievements, metrics }) => {
  const cacheKey = `bullets-${JSON.stringify({ role, company, responsibilities, achievements, metrics })}`;
  const cached = getCachedResponse(cacheKey);
  
  if (cached) return cached;
  
  if (!role || !company) {
    throw new Error('Please provide both job title and company name.');
  }
  
  const prompt = `Generate 4-5 professional, ATS-optimized bullet points for this role:

Role: ${role}
Company: ${company}
Responsibilities: ${responsibilities || 'Not specified'}
Key Achievements: ${achievements || 'Not specified'}
Metrics/Numbers: ${metrics || 'Not specified'}

Guidelines:
- Start with strong action verbs (Led, Developed, Implemented, Achieved, etc.)
- Include quantifiable results where possible (percentages, numbers, timeframes)
- Use industry-relevant keywords
- Focus on impact and achievements, not just duties
- Keep each bullet point to 1-2 lines
- Make them ATS-friendly (no special characters)

Return only the bullet points, one per line, without bullet symbols.`;

  try {
    const response = await axios.post(GEMINI_PROXY, { prompt });
    const text = response.data?.text || '';
    const bulletPoints = text.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .slice(0, 5); // Limit to 5 bullets
    
    if (bulletPoints.length === 0) {
      throw new Error('No bullet points generated');
    }
    
    setCachedResponse(cacheKey, bulletPoints);
    return bulletPoints;
  } catch (error) {
    console.warn('Falling back to local bullet generation:', error?.response?.status || error?.message || error);
    return buildFallbackBullets({ role, company, responsibilities, achievements, metrics });
  }
};

// Advanced skills suggestion with categorization
export const generateCategorizedSkills = async ({ experience, education, targetRole, industry }) => {
  const cacheKey = `skills-${JSON.stringify({ experience, education, targetRole, industry })}`;
  const cached = getCachedResponse(cacheKey);
  
  if (cached) return cached;
  
  if (!experience || experience.length === 0) {
    throw new Error('Please add work experience to generate relevant skills.');
  }
  
  const prompt = `Suggest relevant skills categorized by type for this professional profile:

Experience: ${experience.map(exp => `${exp.role} at ${exp.company}`).join(', ')}
Education: ${education?.map(edu => `${edu.degree} from ${edu.school}`).join(', ') || 'Not specified'}
Target Role: ${targetRole || 'Not specified'}
Industry: ${industry || 'General'}

Provide skills in these categories (return as JSON):
{
  "technical": [list of 6-8 technical skills],
  "soft": [list of 4-6 soft skills],
  "industry": [list of 4-6 industry-specific skills],
  "tools": [list of 4-6 tools/software]
}

Focus on skills that are:
- Relevant to the experience and target role
- Popular in the industry
- ATS-friendly keywords
- In-demand skills for the current market`;

  try {
    const response = await axios.post(GEMINI_PROXY, { prompt });
    const text = response.data?.text || '';
    
    // Try to parse as JSON first
    try {
      const skillsObject = JSON.parse(text);
      setCachedResponse(cacheKey, skillsObject);
      return skillsObject;
    } catch {
      // Fallback to text parsing
      const skills = text.split(/[,\n]/).map(s => s.trim()).filter(s => s.length > 0);
      const fallbackSkills = {
        technical: skills.slice(0, 8),
        soft: [],
        industry: [],
        tools: []
      };
      setCachedResponse(cacheKey, fallbackSkills);
      return fallbackSkills;
    }
  } catch (error) {
    console.warn('Falling back to local skills generation:', error?.response?.status || error?.message || error);
    const fallbackSkills = buildFallbackSkills({ experience, targetRole, industry });
    setCachedResponse(cacheKey, fallbackSkills);
    return fallbackSkills;
  }
};

// Resume optimization analyzer
export const analyzeResumeOptimization = async (resumeData) => {
  const cacheKey = `analysis-${JSON.stringify(resumeData)}`;
  const cached = getCachedResponse(cacheKey);
  
  if (cached) return cached;
  
  const prompt = `Analyze this resume for ATS optimization and provide improvement suggestions:

Resume Data:
- Name: ${resumeData.personalInfo?.name || 'Not provided'}
- Summary: ${resumeData.summary || 'Not provided'}
- Experience: ${resumeData.experience?.length || 0} positions
- Education: ${resumeData.education?.length || 0} entries
- Skills: ${resumeData.skills?.length || 0} skills listed

Provide analysis in JSON format:
{
  "score": number (1-100),
  "strengths": [list of strengths],
  "weaknesses": [list of areas to improve],
  "suggestions": [specific actionable suggestions],
  "atsCompatibility": {
    "score": number (1-100),
    "issues": [list of ATS issues]
  },
  "keywords": [missing important keywords for their field]
}`;

  try {
    const response = await axios.post(GEMINI_PROXY, { prompt });
    const text = response.data?.text || '';
    
    try {
      const analysis = JSON.parse(text);
      setCachedResponse(cacheKey, analysis);
      return analysis;
    } catch {
      // Fallback analysis
      const fallbackAnalysis = {
        score: 75,
        strengths: ['Resume structure is clear'],
        weaknesses: ['Could use more quantified achievements'],
        suggestions: ['Add more metrics and numbers', 'Include industry keywords'],
        atsCompatibility: { score: 80, issues: [] },
        keywords: []
      };
      setCachedResponse(cacheKey, fallbackAnalysis);
      return fallbackAnalysis;
    }
  } catch (error) {
    console.error('Error analyzing resume:', error);
    throw new Error('Failed to analyze resume.');
  }
};

// Cover letter generation
export const generateCoverLetter = async ({ resumeData, jobDescription, companyName, position }) => {
  const cacheKey = `cover-letter-${JSON.stringify({ resumeData, jobDescription, companyName, position })}`;
  const cached = getCachedResponse(cacheKey);
  
  if (cached) return cached;
  
  const prompt = `Generate a professional cover letter based on this information:

Applicant: ${resumeData.personalInfo?.name || 'Applicant'}
Target Company: ${companyName || 'Company'}
Position: ${position || 'Position'}
Experience: ${resumeData.experience?.map(exp => `${exp.role} at ${exp.company}`).join(', ') || 'None provided'}
Key Skills: ${resumeData.skills?.slice(0, 8).join(', ') || 'None provided'}
Job Description: ${jobDescription || 'Not provided'}

Create a cover letter that:
- Is 3-4 paragraphs long
- Shows genuine interest in the company and role
- Highlights relevant experience and achievements
- Matches skills to job requirements
- Has a professional yet personable tone
- Includes a strong opening and closing

Return only the cover letter text.`;

  try {
    const response = await axios.post(GEMINI_PROXY, { prompt });
    const result = response.data?.text?.trim() || '';
    
    if (!result) throw new Error('Empty AI response');
    
    setCachedResponse(cacheKey, result);
    return result;
  } catch (error) {
    console.warn('Falling back to local cover letter generation:', error?.response?.status || error?.message || error);
    return [
      `Dear Hiring Manager,`,
      '',
      `I am writing to express my interest in the ${position || 'position'} role at ${companyName || 'your company'}.`,
      `My background in ${resumeData.experience?.[0]?.role || 'relevant experience'} and skills in ${resumeData.skills?.slice(0, 4).join(', ') || 'key professional skills'} make me a strong fit for this opportunity.`,
      `I would welcome the chance to contribute to your team and would appreciate the opportunity to discuss my qualifications further.`,
      '',
      'Sincerely,',
      resumeData.personalInfo?.name || 'Applicant',
    ].join('\n');
  }
};

// Clear AI cache
export const clearAICache = () => {
  if (typeof window === 'undefined') return;
  
  const keys = Object.keys(localStorage);
  keys.forEach(key => {
    if (key.startsWith(CACHE_KEY_PREFIX)) {
      localStorage.removeItem(key);
    }
  });
};

// Industry-specific keywords database
const INDUSTRY_KEYWORDS = {
  software: [
    'Agile', 'Scrum', 'CI/CD', 'DevOps', 'Microservices', 'API', 'REST', 'GraphQL',
    'Cloud', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'Git', 'Testing', 'TDD',
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'SQL',
  ],
  marketing: [
    'SEO', 'SEM', 'Content Strategy', 'Social Media', 'Analytics', 'Campaign Management',
    'Brand Development', 'Market Research', 'Lead Generation', 'Conversion Rate',
    'A/B Testing', 'Email Marketing', 'Google Analytics', 'CRM', 'ROI',
  ],
  finance: [
    'Financial Analysis', 'Forecasting', 'Budgeting', 'Risk Management', 'Compliance',
    'GAAP', 'Financial Modeling', 'Excel', 'QuickBooks', 'SAP', 'Audit', 'Tax',
    'Portfolio Management', 'Investment Strategy', 'Financial Reporting',
  ],
  sales: [
    'Lead Generation', 'Pipeline Management', 'CRM', 'Salesforce', 'Negotiation',
    'Client Relations', 'Revenue Growth', 'Account Management', 'B2B', 'B2C',
    'Sales Strategy', 'Market Analysis', 'Quota Achievement', 'Closing',
  ],
  healthcare: [
    'Patient Care', 'HIPAA', 'EMR/EHR', 'Clinical Documentation', 'Medical Terminology',
    'Healthcare Compliance', 'Quality Improvement', 'Care Coordination', 'Diagnosis',
    'Treatment Planning', 'Patient Safety', 'Healthcare Technology',
  ],
  education: [
    'Curriculum Development', 'Lesson Planning', 'Student Assessment', 'Classroom Management',
    'Educational Technology', 'Differentiated Instruction', 'Learning Outcomes',
    'Parent Communication', 'Special Education', 'Online Learning', 'Assessment',
  ],
};

// Action verbs for strong bullet points
const ACTION_VERBS = {
  leadership: ['Led', 'Directed', 'Managed', 'Supervised', 'Coordinated', 'Orchestrated', 'Spearheaded', 'Drove'],
  achievement: ['Achieved', 'Exceeded', 'Delivered', 'Accomplished', 'Attained', 'Secured', 'Earned'],
  creation: ['Created', 'Developed', 'Built', 'Designed', 'Established', 'Implemented', 'Launched'],
  improvement: ['Improved', 'Enhanced', 'Optimized', 'Streamlined', 'Increased', 'Reduced', 'Boosted'],
  analysis: ['Analyzed', 'Evaluated', 'Assessed', 'Investigated', 'Researched', 'Identified'],
  collaboration: ['Collaborated', 'Partnered', 'Coordinated', 'Facilitated', 'United', 'Aligned'],
};

/**
 * Detect industry from resume content
 */
export function detectIndustry(resume) {
  const text = JSON.stringify(resume).toLowerCase();
  const scores = {};

  Object.keys(INDUSTRY_KEYWORDS).forEach((industry) => {
    const keywords = INDUSTRY_KEYWORDS[industry];
    scores[industry] = keywords.reduce((score, keyword) => {
      return score + (text.includes(keyword.toLowerCase()) ? 1 : 0);
    }, 0);
  });

  const detectedIndustry = Object.keys(scores).reduce((a, b) =>
    scores[a] > scores[b] ? a : b
  );

  return detectedIndustry;
}

/**
 * Get relevant keywords for industry
 */
export function getIndustryKeywords(industry) {
  return INDUSTRY_KEYWORDS[industry] || INDUSTRY_KEYWORDS.software;
}

/**
 * Calculate ATS score for resume
 */
export function calculateATSScore(resume) {
  let score = 0;
  const feedback = [];
  const maxScore = 100;

  // Check personal info completeness (20 points)
  const personalInfo = resume.personalInfo || {};
  let personalInfoScore = 0;
  
  if (personalInfo.name) personalInfoScore += 5;
  if (personalInfo.email) personalInfoScore += 5;
  if (personalInfo.phone) personalInfoScore += 5;
  if (personalInfo.linkedin || personalInfo.github) personalInfoScore += 5;
  
  score += personalInfoScore;
  if (personalInfoScore < 20) {
    feedback.push({
      type: 'warning',
      category: 'Contact Info',
      message: 'Add complete contact information (name, email, phone, LinkedIn)',
    });
  }

  // Check summary (15 points)
  const summary = resume.summary || '';
  const summaryWordCount = summary.trim().split(/\s+/).length;
  
  if (summaryWordCount >= 50) {
    score += 15;
  } else if (summaryWordCount >= 20) {
    score += 10;
    feedback.push({
      type: 'info',
      category: 'Summary',
      message: 'Expand your professional summary to 50+ words for better impact',
    });
  } else {
    feedback.push({
      type: 'error',
      category: 'Summary',
      message: 'Add a professional summary (50+ words recommended)',
    });
  }

  // Check experience (30 points)
  const experience = resume.experience || [];
  if (experience.length > 0) {
    score += 10;
    
    const hasQuantifiableResults = experience.some((exp) =>
      exp.bullets?.some((bullet) => /\d+/.test(bullet))
    );
    if (hasQuantifiableResults) {
      score += 10;
    } else {
      feedback.push({
        type: 'warning',
        category: 'Experience',
        message: 'Add quantifiable results (numbers, percentages) to your achievements',
      });
    }

    const hasStrongVerbs = experience.some((exp) =>
      exp.bullets?.some((bullet) => {
        const firstWord = bullet.trim().split(' ')[0];
        return Object.values(ACTION_VERBS).flat().some(verb => 
          firstWord.toLowerCase().includes(verb.toLowerCase())
        );
      })
    );
    if (hasStrongVerbs) {
      score += 10;
    } else {
      feedback.push({
        type: 'info',
        category: 'Experience',
        message: 'Start bullet points with strong action verbs (Led, Developed, Achieved, etc.)',
      });
    }
  } else {
    feedback.push({
      type: 'error',
      category: 'Experience',
      message: 'Add work experience to your resume',
    });
  }

  // Check education (10 points)
  const education = resume.education || [];
  if (education.length > 0) {
    score += 10;
  } else {
    feedback.push({
      type: 'warning',
      category: 'Education',
      message: 'Add your educational background',
    });
  }

  // Check skills (15 points)
  const skills = resume.skills || [];
  if (skills.length >= 8) {
    score += 15;
  } else if (skills.length >= 5) {
    score += 10;
    feedback.push({
      type: 'info',
      category: 'Skills',
      message: 'Add more skills (8+ recommended)',
    });
  } else {
    feedback.push({
      type: 'warning',
      category: 'Skills',
      message: 'Add at least 5-8 relevant skills',
    });
  }

  // Check keywords (10 points)
  const industry = detectIndustry(resume);
  const keywords = getIndustryKeywords(industry);
  const resumeText = JSON.stringify(resume).toLowerCase();
  const matchedKeywords = keywords.filter(keyword => 
    resumeText.includes(keyword.toLowerCase())
  );
  
  const keywordScore = Math.min(10, (matchedKeywords.length / keywords.length) * 10);
  score += Math.round(keywordScore);
  
  if (keywordScore < 5) {
    feedback.push({
      type: 'warning',
      category: 'Keywords',
      message: `Add more ${industry} industry keywords to improve ATS compatibility`,
      suggestions: keywords.slice(0, 5),
    });
  }

  return {
    score: Math.round(score),
    maxScore,
    percentage: Math.round((score / maxScore) * 100),
    grade: score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D',
    feedback,
    industry,
    matchedKeywords: matchedKeywords.slice(0, 10),
  };
}

/**
 * Get AI suggestions for improving bullet points
 */
export function improveBulletPoint(bullet) {
  const suggestions = [];

  // Check if starts with action verb
  const firstWord = bullet.trim().split(' ')[0];
  const hasActionVerb = Object.values(ACTION_VERBS).flat().some(verb =>
    firstWord.toLowerCase().includes(verb.toLowerCase())
  );

  if (!hasActionVerb) {
    const category = bullet.toLowerCase().includes('manage') ? 'leadership'
      : bullet.toLowerCase().includes('creat') ? 'creation'
      : bullet.toLowerCase().includes('improv') ? 'improvement'
      : 'achievement';
    
    suggestions.push({
      type: 'verb',
      message: 'Start with a strong action verb',
      examples: ACTION_VERBS[category].slice(0, 3),
    });
  }

  // Check for quantifiable metrics
  if (!/\d+/.test(bullet)) {
    suggestions.push({
      type: 'metrics',
      message: 'Add quantifiable results (numbers, percentages, time saved)',
      examples: ['Increased sales by 25%', 'Reduced costs by $50K', 'Managed team of 10'],
    });
  }

  // Check length
  const wordCount = bullet.trim().split(/\s+/).length;
  if (wordCount < 8) {
    suggestions.push({
      type: 'length',
      message: 'Expand bullet point with more details (aim for 10-20 words)',
    });
  } else if (wordCount > 25) {
    suggestions.push({
      type: 'length',
      message: 'Shorten bullet point for better readability (aim for 10-20 words)',
    });
  }

  // Check for impact
  const impactWords = ['increased', 'reduced', 'improved', 'achieved', 'saved', 'generated', 'delivered'];
  const hasImpact = impactWords.some(word => bullet.toLowerCase().includes(word));
  
  if (!hasImpact) {
    suggestions.push({
      type: 'impact',
      message: 'Highlight the impact or outcome of your action',
      examples: ['...resulting in 30% efficiency gain', '...leading to $100K revenue increase'],
    });
  }

  return suggestions;
}

/**
 * Suggest missing keywords for better ATS performance
 */
export function suggestKeywords(resume) {
  const industry = detectIndustry(resume);
  const industryKeywords = getIndustryKeywords(industry);
  const resumeText = JSON.stringify(resume).toLowerCase();
  
  const missingKeywords = industryKeywords.filter(
    keyword => !resumeText.includes(keyword.toLowerCase())
  );

  return {
    industry,
    suggested: missingKeywords.slice(0, 10),
    priority: missingKeywords.slice(0, 5),
  };
}
