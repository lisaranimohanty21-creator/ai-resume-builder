import { NextResponse } from 'next/server';

// Server-side PDF rendering using Puppeteer for pixel-perfect export
export async function POST(req) {
  try {
    const {
      fileName = 'resume',
      resumeData = null,
      templateId = null,
      customization = null,
      marginMm = 3,
    } = await req.json();

    if (!resumeData) {
      return NextResponse.json({ error: 'No resume data provided' }, { status: 400 });
    }

    if (process.env.NODE_ENV !== 'production') {
      console.log('render-pdf request meta', {
        hasResumeData: Boolean(resumeData),
        templateId,
        hasCustomization: Boolean(customization),
        marginMm,
      });
    }

    // Get the base URL to navigate to our local export view
    const origin = req.nextUrl.origin;

    // Dynamically import puppeteer to avoid bundling it into serverless builds
    const puppeteer = await import('puppeteer');

    // Launch browser with optimized settings for PDF rendering
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    });
    
    const page = await browser.newPage();

    // Set viewport to match A4 width at high DPI for crisp rendering
    await page.setViewport({
      width: 794, // A4 width in pixels at 96 DPI
      height: 1123, // A4 height in pixels at 96 DPI
      deviceScaleFactor: 2 // High DPI for better quality
    });

    // Force screen media type so Tailwind breakpoints (like md:flex-row) and exact styles apply
    await page.emulateMediaType('screen');

    // Inject data into the page before it loads
    await page.evaluateOnNewDocument(
      (data, tId, cust) => {
        window.__RESUME_DATA__ = data;
        window.__TEMPLATE_ID__ = tId;
        window.__CUSTOMIZATION__ = cust;
      },
      resumeData,
      templateId,
      customization
    );

    // Navigate to the export view page
    await page.goto(`${origin}/resume/export-view`, { 
      waitUntil: ['networkidle0', 'domcontentloaded'],
      timeout: 30000 
    });

    // Wait for fonts to be fully loaded
    await page.evaluateHandle('document.fonts.ready');
    
    // Additional delay for any async rendering and images
    await new Promise(resolve => setTimeout(resolve, 800));

    // Get actual content height to make a single continuous page
    const contentHeight = await page.evaluate(() => {
      const container = document.getElementById('resume-export-inner');
      return container ? container.offsetHeight : document.documentElement.offsetHeight;
    });

    const pxPerMm = 3.779527;
    const totalMarginPx = marginMm * 2 * pxPerMm;
    const scale = (794 - totalMarginPx) / 794;
    const pdfHeight = Math.max(1123, (contentHeight * scale) + totalMarginPx);
    const margin = `${marginMm}mm`;
    
    // Generate PDF with print settings for exact match
    const pdfBuffer = await page.pdf({
      width: '794px',
      height: `${pdfHeight}px`,
      printBackground: true,
      margin: {
        top: margin,
        bottom: margin,
        left: margin,
        right: margin
      },
      preferCSSPageSize: false,
      scale: scale,
      displayHeaderFooter: false,
    });

    await browser.close();

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fileName}.pdf"`
      }
    });
  } catch (e) {
    console.error('render-pdf error', e?.message || e);
    return NextResponse.json({ error: 'Failed to render PDF on server', details: e?.message || String(e) }, { status: 500 });
  }
}
