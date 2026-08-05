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
    const { resumeData, jobDescription, companyName, position, tone } = await req.json();
    
    if (!GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }
    
    if (!resumeData) {
      return NextResponse.json({ error: 'Resume data is required' }, { status: 400 });
    }

    const preferredModel = normalizeModelName(DEFAULT_MODEL);
    const envModelUrl = `https://generativelanguage.googleapis.com/v1beta/${preferredModel}:generateContent`;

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
${tone ? `- Use a ${tone} tone` : ''}

Return only the cover letter text.`;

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
      
      return NextResponse.json({ coverLetter: text });
    } catch (e) {
      console.error('Cover letter generation failed:', e?.response?.data || e?.message || e);
      return NextResponse.json({ 
        error: 'Cover letter generation failed', 
        details: e?.message || String(e) 
      }, { status: 500 });
    }
  } catch (e) {
    const upstream = e?.response?.data || e?.response || e?.message || String(e);
    console.error('cover-letter error', upstream);
    const status = e?.response?.status || 500;
    return NextResponse.json({ error: 'AI request failed', details: upstream }, { status });
  }
}