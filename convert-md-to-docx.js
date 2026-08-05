const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, Table, TableRow, TableCell, WidthType, ShadingType, Header, Footer, PageNumber, convertInchesToTwip } = require('docx');

const MD_FILE = path.join(__dirname, 'docs', 'project-report.md');
const DOCX_FILE = path.join(__dirname, 'docs', 'project-report.docx');

const md = fs.readFileSync(MD_FILE, 'utf8');
const lines = md.split('\n');

const children = [];
let inCodeBlock = false;
let inTable = false;
let tableRows = [];
let tableAligns = [];
let i = 0;

function addParagraph(text, options = {}) {
  const {
    heading = false,
    level = 1,
    bold = false,
    italic = false,
    align = AlignmentType.LEFT,
    spacing = {},
    bullet = false,
    indent = null,
  } = options;

  const runs = [];
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**')) {
      const content = part.slice(2, -2);
      if (content) runs.push(new TextRun({ text: content, bold: true, font: 'Times New Roman', size: 24 }));
    } else if (part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
      const content = part.slice(1, -1);
      if (content) runs.push(new TextRun({ text: content, italics: true, font: 'Times New Roman', size: 24 }));
    } else if (part) {
      runs.push(new TextRun({ text: part, font: 'Times New Roman', size: 24 }));
    }
  }

  if (heading) {
    const headingLevel = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4][Math.min(level - 1, 3)];
    children.push(new Paragraph({
      text: text.replace(/\*/g, ''),
      heading: headingLevel,
      spacing: { before: 300, after: 200 },
      alignment: align,
    }));
  } else if (bullet) {
    children.push(new Paragraph({
      children: runs.length > 0 ? runs : [new TextRun({ text: text || '', font: 'Times New Roman', size: 24 })],
      spacing: { before: 100, after: 100, line: 360 },
      bullet: { level: indent === true ? 1 : 0 },
      indent: bullet ? { left: 720, hanging: 360 } : undefined,
    }));
  } else {
    children.push(new Paragraph({
      children: runs.length > 0 ? runs : [new TextRun({ text: text || '', font: 'Times New Roman', size: 24 })],
      spacing: { before: 120, after: 120, line: 360 },
      alignment: align,
    }));
  }
}

function parseTableRow(line, aligns) {
  const cells = line.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
  return cells.map((cell, idx) => {
    const text = cell.trim();
    return new TableCell({
      children: [new Paragraph({
        children: [new TextRun({ text: text || '', font: 'Times New Roman', size: 22, bold: false })],
        spacing: { before: 60, after: 60, line: 300 },
      })],
      width: { size: 100 / cells.length, type: WidthType.PERCENTAGE },
      shading: { fill: 'F5F5F5', type: ShadingType.CLEAR },
    });
  });
}

while (i < lines.length) {
  const line = lines[i];

  if (line.startsWith('```')) {
    if (!inCodeBlock) {
      inCodeBlock = true;
      i++;
      continue;
    } else {
      inCodeBlock = false;
      i++;
      continue;
    }
  }

  if (inCodeBlock) {
    children.push(new Paragraph({
      children: [new TextRun({ text: line, font: 'Courier New', size: 18, italics: true })],
      spacing: { before: 60, after: 60, line: 300 },
      indent: { left: 360 },
    }));
    i++;
    continue;
  }

  if (line.startsWith('|') && line.endsWith('|')) {
    if (!inTable) {
      inTable = true;
      tableRows = [];
      tableAligns = [];
      i++;
      continue;
    }
    
    const trimmed = line.trim();
    if (trimmed.replace(/[|\-\s]/g, '').length === 0) {
      i++;
      continue;
    }

    const aligns = trimmed.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1).map(cell => {
      const t = cell.trim();
      if (t.startsWith(':') && t.endsWith(':')) return AlignmentType.CENTER;
      if (t.endsWith(':')) return AlignmentType.RIGHT;
      return AlignmentType.LEFT;
    });

    tableAligns = aligns;
    
    const cells = trimmed.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
    tableRows.push(new TableRow({
      children: cells.map((cell, idx) => {
        const text = cell.trim().replace(/^:+\|?\|:+\|?$/g, '').trim();
        let align = AlignmentType.LEFT;
        const clean = cell.trim();
        if (clean.startsWith(':') && clean.endsWith(':')) align = AlignmentType.CENTER;
        else if (clean.endsWith(':')) align = AlignmentType.RIGHT;
        
        return new TableCell({
          children: [new Paragraph({
            children: [new TextRun({ text: text || '', font: 'Times New Roman', size: 22 })],
            alignment: align,
            spacing: { before: 60, after: 60, line: 300 },
          })],
          width: { size: 100 / cells.length, type: WidthType.PERCENTAGE },
        });
      }),
    }));

    i++;
    continue;
  }

  if (inTable && !line.startsWith('|')) {
    if (tableRows.length > 0) {
      children.push(new Table({
        rows: tableRows,
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 1 },
          bottom: { style: BorderStyle.SINGLE, size: 1 },
          left: { style: BorderStyle.SINGLE, size: 1 },
          right: { style: BorderStyle.SINGLE, size: 1 },
          insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
          insideVertical: { style: BorderStyle.SINGLE, size: 1 },
        },
      }));
      children.push(new Paragraph({ spacing: { before: 100, after: 100 } }));
    }
    inTable = false;
    tableRows = [];
    tableAligns = [];
  }

  if (!inTable && !inCodeBlock) {
    if (line.startsWith('# ')) {
      addParagraph(line.slice(2), { heading: true, level: 1, bold: true });
    } else if (line.startsWith('## ')) {
      addParagraph(line.slice(3), { heading: true, level: 2, bold: true });
    } else if (line.startsWith('### ')) {
      addParagraph(line.slice(4), { heading: true, level: 3, bold: true });
    } else if (line.startsWith('#### ')) {
      addParagraph(line.slice(5), { heading: true, level: 4, bold: true });
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      addParagraph(line.slice(2), { bullet: true, indent: true });
    } else if (/^\d+\.\s/.test(line)) {
      const text = line.replace(/^\d+\.\s/, '');
      addParagraph(text, { bullet: true, indent: true });
    } else if (line.trim() === '---' || line.trim() === '***') {
      children.push(new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' } },
        spacing: { before: 200, after: 200 },
      }));
    } else if (line.trim() === '') {
      children.push(new Paragraph({ spacing: { before: 60, after: 60 } }));
    } else {
      const text = line
        .replace(/^#{1,6}\s/g, '')
        .replace(/\*\*/g, 'BOLD_MARKER')
        .replace(/\*/g, 'ITALIC_MARKER')
        .replace(/</g, '<')
        .replace(/>/g, '>');
      
      const runs = [];
      const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
      
      for (const part of parts) {
        if (part.includes('BOLD_MARKER')) {
          const content = part.replace(/BOLD_MARKER/g, '').replace(/ITALIC_MARKER/g, '');
          if (content) runs.push(new TextRun({ text: content, bold: true, font: 'Times New Roman', size: 24 }));
        } else if (part.includes('ITALIC_MARKER')) {
          const content = part.replace(/ITALIC_MARKER/g, '');
          if (content) runs.push(new TextRun({ text: content, italics: true, font: 'Times New Roman', size: 24 }));
        } else if (part) {
          runs.push(new TextRun({ text: part, font: 'Times New Roman', size: 24 }));
        }
      }

      if (runs.length === 0 && line.trim()) {
        runs.push(new TextRun({ text: line.trim(), font: 'Times New Roman', size: 24 }));
      }

      children.push(new Paragraph({
        children: runs.length > 0 ? runs : [new TextRun({ text: line.trim() || '', font: 'Times New Roman', size: 24 })],
        spacing: { before: 100, after: 100, line: 360 },
        alignment: AlignmentType.JUSTIFIED,
      }));
    }
  }

  i++;
}

if (inTable && tableRows.length > 0) {
  children.push(new Table({
    rows: tableRows,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1 },
      bottom: { style: BorderStyle.SINGLE, size: 1 },
      left: { style: BorderStyle.SINGLE, size: 1 },
      right: { style: BorderStyle.SINGLE, size: 1 },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
      insideVertical: { style: BorderStyle.SINGLE, size: 1 },
    },
  }));
}

const doc = new Document({
  sections: [{
    properties: {
      page: {
        margin: {
          top: convertInchesToTwip(1),
          right: convertInchesToTwip(1),
          bottom: convertInchesToTwip(1),
          left: convertInchesToTwip(1.5),
        },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          children: [new TextRun({ text: 'ATS Resume Builder - Project Report', font: 'Times New Roman', size: 18, italics: true, color: '666666' })],
          alignment: AlignmentType.CENTER,
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          children: [new TextRun({ text: 'Page ', font: 'Times New Roman', size: 18, italics: true, color: '666666' }), new TextRun({ children: [PageNumber.CURRENT], font: 'Times New Roman', size: 18, italics: true, color: '666666' })],
          alignment: AlignmentType.CENTER,
        })],
      }),
    },
    children: children,
  }],
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync(DOCX_FILE, buffer);
  console.log('DOCX generated successfully at:', DOCX_FILE);
  console.log('File size:', (buffer.length / 1024).toFixed(2), 'KB');
}).catch(err => {
  console.error('Error generating DOCX:', err);
  process.exit(1);
});
