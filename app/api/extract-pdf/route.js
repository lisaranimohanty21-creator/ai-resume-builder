// Server-side PDF text extraction using pdf-parse
import { NextResponse } from 'next/server';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    console.log('Uploaded file:', file);
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }
    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    console.log('Buffer length:', buffer.length);
    // Dynamically import pdf-parse to avoid build-time issues
    const pdfParse = (await import('pdf-parse')).default;
    // Parse PDF using pdf-parse
    const data = await pdfParse(buffer);
    return NextResponse.json({
      text: data.text,
      pages: data.numpages,
      info: data.info,
      metadata: data.metadata
    });
  } catch (error) {
    console.error('PDF extraction error:', error);
    return NextResponse.json(
      { error: 'Failed to extract PDF text', details: error.message },
      { status: 500 }
    );
  }
}
