import { NextResponse } from 'next/server';
import axios from 'axios';

const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_KEY;
const DEFAULT_MODEL = process.env.GOOGLE_GEMINI_MODEL || process.env.GEMINI_MODEL || 'models/gemini-3.5-flash';
const DEFAULT_MODEL_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent';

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
    const { rawText } = await req.json();
    
    if (!GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }
    
    if (!rawText || typeof rawText !== 'string' || rawText.trim().length === 0) {
      return NextResponse.json({ error: 'No text content to parse' }, { status: 400 });
    }

    console.log(`AI Resume Parse request: text length=${rawText.length}`);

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

    try {
      const preferredModel = normalizeModelName(DEFAULT_MODEL);
      const envModelUrl = `https://generativelanguage.googleapis.com/v1beta/${preferredModel}:generateContent`;
      
      const bodyContent = {
        contents: [
          { parts: [{ text: prompt }] }
        ]
      };

      const resp = await callGenerate(envModelUrl, bodyContent);
      let text = resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || resp.data?.candidates?.[0]?.output?.text || '';
      
      // Clean up any potential markdown formatting
      text = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      
      const parsed = JSON.parse(text);
      return NextResponse.json({ parsed });
    } catch (e) {
      console.error('AI Resume parsing failed:', e?.response?.data || e?.message || e);
      return NextResponse.json({ 
        error: 'AI Resume parsing failed', 
        details: e?.message || String(e) 
      }, { status: 500 });
    }
  } catch (e) {
    const upstream = e?.response?.data || e?.response || e?.message || String(e);
    console.error('ai parse-resume error', upstream);
    const status = e?.response?.status || 500;
    return NextResponse.json({ error: 'AI request failed', details: upstream }, { status });
  }
}