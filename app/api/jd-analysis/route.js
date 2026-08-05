import { NextResponse } from 'next/server';
import axios from 'axios';

const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_KEY;
const DEFAULT_MODEL = process.env.GOOGLE_GEMINI_MODEL || process.env.GEMINI_MODEL || 'models/gemini-3.5-flash';

function normalizeModelName(modelName) {
  let model = modelName || 'models/gemini-3.5-flash';
  if (model.includes('gemini-2.0-flash') || model.includes('gemini-2.5-flash') || model.includes('gemini-1.5-flash')) {
    model = 'models/gemini-3.5-flash';
  }
  if (model.startsWith('models/')) return model;
  return `models/${model}`;
}

async function callGenerate(url, body) {
  return axios.post(`${url}?key=${GEMINI_API_KEY}`, body, { 
    headers: { 'Content-Type': 'application/json' }, 
    timeout: 30000 
  });
}

export async function POST(req) {
  try {
    const { resumeData, jobDescription, action } = await req.json();
    
    if (!GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }
    
    if (!resumeData || !jobDescription || !jobDescription.trim()) {
      return NextResponse.json({ error: 'Missing resume data or job description' }, { status: 400 });
    }

    const preferredModel = normalizeModelName(DEFAULT_MODEL);
    const envModelUrl = `https://generativelanguage.googleapis.com/v1beta/${preferredModel}:generateContent`;

    let prompt = '';
    
    if (action === 'analyze') {
      prompt = `Analyze this resume against the following Job Description for ATS compatibility and alignment:

Resume Data:
${JSON.stringify(resumeData, null, 2)}

Job Description:
${jobDescription}

Provide analysis in JSON format ONLY. Do not include markdown code block formatting or any conversational text.

Schema:
{
  "score": number (1-100, representing match rate),
  "strengths": ["list of strengths matching the JD"],
  "weaknesses": ["list of gaps or areas where the resume doesn't align with the JD"],
  "suggestions": ["specific actionable suggestions on what to edit"],
  "matchingKeywords": ["important keywords from the JD that are in the resume"],
  "missingKeywords": ["important keywords from the JD that are missing in the resume"]
}`;
    } else if (action === 'tailor') {
      prompt = `You are an expert ATS optimization agent. Your task is to rewrite parts of the user's resume to tailor it specifically to the target Job Description. 
Do NOT alter the names of companies, schools, degrees, locations, start/end dates, or project names. 
Instead, rewrite the professional summary, select/reorganize skills, and modify experience bullet points and project descriptions to naturally incorporate the missing keywords and align with the core requirements of the job description.

Respond ONLY with a valid JSON object matching the following schema. Do not include markdown code block formatting or any conversational text.

Schema of output (keep the same structure, only update content):
{
  "personalInfo": {
    "name": "${resumeData.personalInfo?.name || ''}",
    "email": "${resumeData.personalInfo?.email || ''}",
    "phone": "${resumeData.personalInfo?.phone || ''}",
    "location": "${resumeData.personalInfo?.location || ''}",
    "linkedin": "${resumeData.personalInfo?.linkedin || ''}",
    "github": "${resumeData.personalInfo?.github || ''}"
  },
  "summary": "Tailored professional summary incorporating key requirements",
  "experience": [
    {
      "role": "Keep original",
      "company": "Keep original",
      "location": "Keep original",
      "start": "Keep original",
      "end": "Keep original",
      "bullets": [
        "Tailored achievement bullet point 1",
        "Tailored achievement bullet point 2"
      ]
    }
  ],
  "education": ${JSON.stringify(resumeData.education || [])},
  "skills": [
    "Tailored skill 1",
    "Tailored skill 2"
  ],
  "projects": [
    {
      "name": "Keep original",
      "description": "Tailored description focusing on relevant skills",
      "technologies": "Keep original"
    }
  ],
  "certifications": ${JSON.stringify(resumeData.certifications || [])},
  "customSections": ${JSON.stringify(resumeData.customSections || [])}
}

Original Resume:
${JSON.stringify(resumeData, null, 2)}

Target Job Description:
${jobDescription}`;
    } else {
      return NextResponse.json({ error: 'Invalid action. Use "analyze" or "tailor"' }, { status: 400 });
    }

    try {
      const bodyContent = {
        contents: [
          { parts: [{ text: prompt }] }
        ]
      };

      const resp = await callGenerate(envModelUrl, bodyContent);
      let text = resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || resp.data?.candidates?.[0]?.output?.text || '';
      
      // Clean up any potential markdown formatting
      text = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      
      const result = JSON.parse(text);
      
      // For tailor action, ensure critical structural items remain unchanged
      if (action === 'tailor') {
        result.education = resumeData.education || [];
        result.certifications = resumeData.certifications || [];
        result.customSections = resumeData.customSections || [];
        
        // Map experiences and projects back to original metadata
        if (Array.isArray(result.experience) && Array.isArray(resumeData.experience)) {
          result.experience = result.experience.map((exp, idx) => {
            const orig = resumeData.experience[idx] || {};
            return {
              ...exp,
              role: orig.role || exp.role,
              company: orig.company || exp.company,
              location: orig.location || exp.location,
              start: orig.start || exp.start,
              end: orig.end || exp.end,
            };
          });
        }
        
        if (Array.isArray(result.projects) && Array.isArray(resumeData.projects)) {
          result.projects = result.projects.map((proj, idx) => {
            const orig = resumeData.projects[idx] || {};
            return {
              ...proj,
              name: orig.name || proj.name,
              technologies: orig.technologies || proj.technologies,
            };
          });
        }
      }
      
      return NextResponse.json({ result });
    } catch (e) {
      console.error('AI JD analysis/tailoring failed:', e?.response?.data || e?.message || e);
      return NextResponse.json({ 
        error: 'AI processing failed', 
        details: e?.message || String(e) 
      }, { status: 500 });
    }
  } catch (e) {
    const upstream = e?.response?.data || e?.response || e?.message || String(e);
    console.error('jd-analysis error', upstream);
    const status = e?.response?.status || 500;
    return NextResponse.json({ error: 'AI request failed', details: upstream }, { status });
  }
}