// Server-side DOCX text extraction using mammoth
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
    const buffer = Buffer.from(bytes);
    // Dynamically import mammoth to avoid build-time issues
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return NextResponse.json({ text: result.value });
  } catch (error) {
    console.error('DOCX extraction error:', error);
    return NextResponse.json({ error: 'Failed to extract DOCX text', details: error.message }, { status: 500 });
  }
}
