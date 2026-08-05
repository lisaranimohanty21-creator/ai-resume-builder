// Collects all <style> and <link rel="stylesheet"> CSS from the current document for export
export const collectAllActiveStyles = () => {
  let css = '';
  // Inline <style> tags
  document.querySelectorAll('style').forEach(style => {
    if (style.innerHTML) css += style.innerHTML + '\n';
  });
  // Linked stylesheets
  document.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
    try {
      const sheet = Array.from(document.styleSheets).find(s => s.href === link.href);
      if (sheet && sheet.cssRules) {
        for (const rule of sheet.cssRules) {
          css += rule.cssText + '\n';
        }
      }
    } catch {
      // ignore cross-origin
    }
  });
  return css;
};
// Utility helpers extracted from ExportButtons.jsx for reuse in exporters
export const cloneWithInlineStyles = (node) => {
  const clone = node.cloneNode(true);

  const origElements = [node, ...node.querySelectorAll('*')];
  const cloneElements = [clone, ...clone.querySelectorAll('*')];

  for (let i = 0; i < origElements.length; i++) {
    const origEl = origElements[i];
    const cloneEl = cloneElements[i];
    try {
      const computed = window.getComputedStyle(origEl);
      let cssText = '';
      for (let j = 0; j < computed.length; j++) {
        const prop = computed[j];
        const val = computed.getPropertyValue(prop);
        if (!val) continue;
        const low = val.toLowerCase();
        if (low.includes('oklch(') || low.includes('lab(') || low.includes('lch(') || (low.includes('color(') && low.includes('oklch'))) {
          continue;
        }
        if (val) cssText += `${prop}: ${val};`;
      }
      cloneEl.style.cssText = cssText;

      try {
        ['::before', '::after'].forEach((pseudo) => {
          const pseudoStyle = window.getComputedStyle(origEl, pseudo);
          const content = pseudoStyle.getPropertyValue('content');
          if (content && content !== 'none' && content !== 'normal') {
            const pseudoNode = document.createElement('span');
            const cleaned = content.replace(/^"|"$/g, '').replace(/^'|'$/g, '');
            pseudoNode.textContent = cleaned;
            let pseudoCss = '';
            ['color', 'background', 'font', 'font-size', 'display', 'margin', 'padding', 'position', 'top', 'left', 'right', 'bottom'].forEach((p) => {
              const v = pseudoStyle.getPropertyValue(p);
              if (v) pseudoCss += `${p}: ${v};`;
            });
            pseudoNode.style.cssText = pseudoCss;
            if (pseudo === '::before') cloneEl.insertBefore(pseudoNode, cloneEl.firstChild);
            else cloneEl.appendChild(pseudoNode);
          }
        });
      } catch {
        // ignore pseudo element copy errors
      }
    } catch {
      // Silently ignore style copy errors
    }
  }

  return clone;
};

export const disableOKLCHStyleSheets = () => {
  const disabled = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = sheet.cssRules || [];
      let hasOK = false;
      for (const r of Array.from(rules)) {
        if (r.cssText && r.cssText.includes('oklch(')) {
          hasOK = true;
          break;
        }
      }
      const href = sheet.href || (sheet.ownerNode && sheet.ownerNode.getAttribute && sheet.ownerNode.getAttribute('href')) || '';
      if (!hasOK && href && (href.includes('_next/static') || href.includes('.next/static') || href.includes('layout.css') || href.includes('globals.css'))) {
        hasOK = true;
      }
      if (hasOK && sheet.ownerNode) {
        sheet.ownerNode.disabled = true;
        disabled.push(sheet.ownerNode);
      }
    } catch {
      try {
        const href2 = sheet.href || '';
        if (href2 && (href2.includes('_next/static') || href2.includes('.next/static') || href2.includes('layout.css') || href2.includes('globals.css'))) {
          if (sheet.ownerNode) {
            sheet.ownerNode.disabled = true;
            disabled.push(sheet.ownerNode);
          }
        }
      } catch {
        // ignore cross-origin errors
      }
    }
  }
  return disabled;
};

export const restoreDisabledStyleSheets = (disabledNodes = []) => {
  disabledNodes.forEach(node => node.disabled = false);
};

export const collectFontFaceRules = () => {
  let css = '';
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = sheet.cssRules || [];
      for (const r of Array.from(rules)) {
        if (r.cssText && r.cssText.toLowerCase().includes('@font-face')) {
          css += r.cssText + '\n';
        }
      }
    } catch {
      // ignore cross-origin
    }
  }
  return css;
};
