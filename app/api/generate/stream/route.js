import { NextResponse } from 'next/server';

const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_KEY;
const DEFAULT_MODEL = process.env.GOOGLE_GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash';

export async function POST(req) {
  try {
    const { prompt } = await req.json();
    if (!GEMINI_API_KEY) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) return NextResponse.json({ error: 'No prompt provided' }, { status: 400 });

    let modelName = DEFAULT_MODEL.startsWith('models/') ? DEFAULT_MODEL : `models/${DEFAULT_MODEL}`;
    if (modelName.includes('gemini-2.0-flash') || modelName.includes('gemini-2.5-flash') || modelName.includes('gemini-1.5-flash')) {
      modelName = 'models/gemini-3.5-flash';
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/${modelName}:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`;

    const bodyContent = {
      contents: [{ parts: [{ text: prompt }] }]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyContent),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Stream API Error:', errorText);
      return NextResponse.json({ error: 'AI Streaming Failed', details: errorText }, { status: response.status });
    }

    // Return the response stream directly to the client
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value, { stream: true });
            
            // The chunk might contain multiple "data: { ... }" parts
            const lines = chunk.split('\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const dataStr = line.substring(6).trim();
                if (dataStr === '[DONE]') continue;
                
                try {
                  const dataObj = JSON.parse(dataStr);
                  const text = dataObj?.candidates?.[0]?.content?.parts?.[0]?.text;
                  if (text) {
                    // Send the raw text to the client
                    controller.enqueue(new TextEncoder().encode(text));
                  }
                } catch (e) {
                  // Ignore JSON parse errors for incomplete chunks
                }
              }
            }
          }
          controller.close();
        } catch (error) {
          console.error('Stream reading error:', error);
          controller.error(error);
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Streaming endpoint error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
