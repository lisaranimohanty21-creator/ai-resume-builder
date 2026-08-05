import { cloneWithInlineStyles, collectAllActiveStyles, collectFontFaceRules, disableOKLCHStyleSheets, restoreDisabledStyleSheets } from '@/lib/exportUtils';
import { renderResumeToDOM, cleanupExportDOM } from '@/lib/renderForExport.js';

export async function exportToPDFFromNode(node, fileName = 'resume', options = {}) {
  const { marginMm = 3, resumeData, templateId, customization } = options;

  if (!resumeData) {
    throw new Error('Resume data is required for PDF export');
  }

  try {
    // We pass data directly to the server renderer which natively navigates to our export view
    const resp = await fetch('/api/render-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName,
        marginMm,
        resumeData,
        templateId,
        customization,
      })
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error('Server render failed: ' + (err.error || resp.status));
    }

    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('PDF export error:', error);
    throw error;
  }
}

// Alias for consistency - both functions now use server-side rendering
export async function exportToPDFFromNodeServer(node, fileName = 'resume', options = {}) {
  return exportToPDFFromNode(node, fileName, options);
}
