// Simple print helper used by ExportButtons
export async function handlePrintNode(node) {
  const previewNode = node;
  if (!previewNode) throw new Error('Node not provided');

  const printWindow = window.open('', '', 'width=900,height=1200');
  printWindow.document.write('<html><head><title>Print Resume</title>');

  try {
    const headHTML = [];
    document.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
      const href = link.getAttribute('href');
      if (href) headHTML.push(`<link rel="stylesheet" href="${href}">`);
    });
    document.querySelectorAll('style').forEach(style => headHTML.push(`<style>${style.innerHTML}</style>`));
    headHTML.push('<style>@media print{body{margin:0;padding:0} @page{margin:10mm}} #resume-preview{width:100%;max-width:794px;margin:0 auto;box-sizing:border-box;} #resume-preview > *{width:100%;max-width:794px;margin-left:auto;margin-right:auto;box-sizing:border-box;}</style>');
    printWindow.document.write(headHTML.join('\n'));
  } catch {
    // ignore
  }

  printWindow.document.write('</head><body>');
  printWindow.document.write(previewNode.innerHTML);
  printWindow.document.close();
  printWindow.focus();

  try {
    const links = Array.from(printWindow.document.querySelectorAll('link[rel="stylesheet"]'));
    const linkLoaders = links.map(l => new Promise((res) => {
      try { if (l.sheet) return res(); } catch {}
      l.onload = () => res();
      setTimeout(res, 2000);
    }));
    await Promise.all(linkLoaders);
  } catch {}

  setTimeout(() => printWindow.print(), 500);
}
