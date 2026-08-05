// Server-side TXT text extraction (plain text)
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    const bytes = await file.arrayBuffer();
    const text = new TextDecoder().decode(bytes);
    return NextResponse.json({ text });
  } catch (error) {
    console.error('TXT extraction error:', error);
    return NextResponse.json({ error: 'Failed to extract TXT text', details: error.message }, { status: 500 });
  }
}
