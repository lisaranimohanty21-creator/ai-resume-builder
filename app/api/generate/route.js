import { NextResponse } from 'next/server';
import axios from 'axios';

const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_KEY;
const DEFAULT_MODEL = process.env.GOOGLE_GEMINI_MODEL || process.env.GEMINI_MODEL || 'models/gemini-3.5-flash';
const DEFAULT_MODEL_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent';
const LIST_MODELS_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

function normalizeModelName(modelName) {
  let model = modelName || 'models/gemini-3.5-flash';
  if (model.includes('gemini-2.0-flash') || model.includes('gemini-2.5-flash') || model.includes('gemini-1.5-flash')) {
    model = 'models/gemini-3.5-flash';
  }
  if (model.startsWith('models/')) return model;
  return `models/${model}`;
}

async function callGenerate(url, body) {
  return axios.post(`${url}?key=${GEMINI_API_KEY}`, body, { headers: { 'Content-Type': 'application/json' }, timeout: 20000 });
}

export async function POST(req) {
  try {
    const { prompt } = await req.json();
    if (!GEMINI_API_KEY) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) return NextResponse.json({ error: 'No prompt provided' }, { status: 400 });

    console.log(`AI proxy request: prompt length=${prompt.length}`);

    const bodyContent = {
      contents: [
        { parts: [ { text: prompt } ] }
      ]
    };

    // 1) If user specified a preferred model in env, try it first
    const preferredModel = normalizeModelName(DEFAULT_MODEL);
    if (preferredModel) {
      const envModelUrl = `https://generativelanguage.googleapis.com/v1beta/${preferredModel}:generateContent`;
      try {
        const resp = await callGenerate(envModelUrl, bodyContent);
        const result = resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || resp.data?.candidates?.[0]?.output?.text || '';
        return NextResponse.json({ text: result });
      } catch (envErr) {
        console.warn('Preferred model request failed, will attempt other fallbacks. Error:', envErr?.response?.data || envErr?.message || String(envErr));
        // continue to other fallbacks
      }
    }

    try {
      // 2) Try existing gemini-pro generateContent endpoint (older code path)
      const resp = await callGenerate(DEFAULT_MODEL_ENDPOINT, bodyContent);
      const result = resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return NextResponse.json({ text: result });
    } catch (firstErr) {
      const upstream = firstErr?.response?.data || firstErr?.message || String(firstErr);
      console.warn('Primary model request failed, attempting fallback. Error:', upstream);

      // 3) Fallback: list models and attempt compatible endpoints
      try {
        const listResp = await axios.get(`${LIST_MODELS_URL}?key=${GEMINI_API_KEY}`, { timeout: 10000 });
        const models = listResp.data?.models || [];
        let chosen = models.find(m => m.name && /bison|gemini/i.test(m.name)) || models[0];
        if (!chosen) {
          console.error('No models returned from ListModels');
          return NextResponse.json({ error: 'No available models' }, { status: 502 });
        }

        const modelName = chosen.name; // e.g. 'models/text-bison-001'
        console.log('Selected fallback model:', modelName);

        // Try generateText style endpoint first
        const textGenUrl = `https://generativelanguage.googleapis.com/v1beta/${modelName}:generateText`;
        const textBody = { prompt: { text: prompt } };
        try {
          const textResp = await callGenerate(textGenUrl, textBody);
          const candidateText = textResp.data?.candidates?.[0]?.output?.text || textResp.data?.candidates?.[0]?.content?.parts?.[0]?.text || textResp.data?.text || '';
          return NextResponse.json({ text: candidateText });
        } catch {
          // fallback to generateContent if available
          const contentGenUrl = `https://generativelanguage.googleapis.com/v1beta/${modelName}:generateContent`;
          try {
            const contentResp = await callGenerate(contentGenUrl, bodyContent);
            const candidateText = contentResp.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            return NextResponse.json({ text: candidateText });
          } catch (contentErr) {
            const details = (contentErr?.response?.data || contentErr?.message || String(contentErr));
            console.error('Fallback model generation failed:', details);
            return NextResponse.json({ error: 'Upstream AI service error', details }, { status: contentErr?.response?.status || 502 });
          }
        }
      } catch (listErr) {
        console.error('ListModels failed:', listErr?.response?.data || listErr?.message || String(listErr));
        return NextResponse.json({ error: 'Failed to list models or fallback generation failed', details: listErr?.response?.data || listErr?.message || String(listErr) }, { status: 502 });
      }
    }
  } catch (e) {
    const upstream = e?.response?.data || e?.response || e?.message || String(e);
    console.error('ai proxy error', upstream);
    const status = e?.response?.status || 500;
    return NextResponse.json({ error: 'AI request failed', details: upstream }, { status });
  }
}
