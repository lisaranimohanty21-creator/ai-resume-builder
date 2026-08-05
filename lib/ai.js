import axios from 'axios';

const GEMINI_PROXY = '/api/generate';

const buildFallbackSummary = (personalInfo, experience, skills) => {
  const name = personalInfo.name || 'Professional';
  const roleText = experience[0]?.role || 'target role';
  const companyText = experience[0]?.company || 'a company';
  const skillText = (skills || []).slice(0, 4).join(', ');

  return [
    `${name} is a results-oriented professional with experience as ${roleText} at ${companyText}.`,
    `Known for delivering practical outcomes, collaborating effectively, and improving processes through initiative and ownership.`,
    skillText ? `Core strengths include ${skillText}.` : '',
  ].filter(Boolean).join(' ');
};

const buildFallbackBullets = (role, company, responsibilities) => {
  const detail = responsibilities ? `and responsibilities involving ${responsibilities}` : '';
  return [
    `Led ${role} work at ${company} ${detail}`.trim() + '.',
    `Collaborated with team members and stakeholders to deliver consistent results.`,
    `Improved workflows and supported timely execution of key initiatives.`,
    `Contributed to day-to-day operations with a focus on quality and accountability.`,
  ];
};

const buildFallbackSkills = (experience, industry) => {
  const roleText = experience[0]?.role || 'professional';
  const industryText = industry || 'general';

  return [
    roleText,
    industryText,
    'Communication',
    'Problem Solving',
    'Teamwork',
    'Time Management',
    'Process Improvement',
    'Documentation',
  ];
};

// Generate professional summary
export const generateSummary = async (personalInfo, experience, skills) => {
  if (!personalInfo.name || experience.length === 0) {
    throw new Error('Please add your name and at least one work experience to generate a summary.');
  }
  const prompt = `Write a professional resume summary for the following profile:\nName: ${personalInfo.name}\nExperience: ${experience.map(exp => `${exp.role} at ${exp.company}`).join(', ')}\nSkills: ${skills.join(', ')}\n\nThe summary should be 3-4 sentences long, professional and ATS-friendly, highlight key skills and experience, be engaging and results-focused. Return only the summary text.`;

  try {
    const r = await axios.post(GEMINI_PROXY, { prompt });
    if (r.data && r.data.text) return r.data.text.trim();
    throw new Error('Empty AI response');
  } catch (e) {
    console.warn('Falling back to local summary generation:', e?.response?.status || e?.message || e);
    return buildFallbackSummary(personalInfo, experience, skills);
  }
};

// Generate bullet points for work experience
export const generateBulletPoints = async (role, company, responsibilities) => {
  if (!role || !company) throw new Error('Please provide both a job title and company name to generate bullet points.');
  const prompt = `Generate 3-4 professional bullet points for this work experience:\nRole: ${role}\nCompany: ${company}\nBasic responsibilities: ${responsibilities}\nReturn only the bullet points, one per line.`;
  try {
    const r = await axios.post(GEMINI_PROXY, { prompt });
    const text = r.data?.text || '';
    return text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  } catch (e) {
    console.warn('Falling back to local bullet generation:', e?.response?.status || e?.message || e);
    return buildFallbackBullets(role, company, responsibilities);
  }
};

// Generate skills suggestions
export const generateSkills = async (experience, industry) => {
  if (!experience || experience.length === 0) throw new Error('Please add at least one work experience to generate relevant skills.');
  const prompt = `Suggest 8-12 relevant skills for a professional with this background:\nExperience: ${experience.map(exp => `${exp.role} at ${exp.company}`).join(', ')}\nIndustry: ${industry || 'General'}\nReturn only the skill names, separated by commas.`;
  try {
    const r = await axios.post(GEMINI_PROXY, { prompt });
    const text = r.data?.text || '';
    return text.split(',').map(s => s.trim()).filter(s => s.length > 0);
  } catch (e) {
    console.warn('Falling back to local skills generation:', e?.response?.status || e?.message || e);
    return buildFallbackSkills(experience, industry);
  }
};
