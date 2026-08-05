export const DEFAULT_TEMPLATE_ID = 'template1';

export const TEMPLATE_META = {
  template1: {
    name: 'Professional',
    description: 'Clean ATS-friendly design',
    popular: true,
  },
  template2: {
    name: 'Modern Timeline',
    description: 'Timeline-based layout',
    popular: false,
  },
  minimal: {
    name: 'Minimal',
    description: 'Simple and elegant',
    popular: false,
  },
  creative: {
    name: 'Creative',
    description: 'Customizable and modern',
    popular: true,
  },
  modern: {
    name: 'Modern Sidebar',
    description: 'Two-column modern layout',
    popular: false,
  },
  executive: {
    name: 'Executive',
    description: 'Bold professional design',
    popular: false,
  },
  tech: {
    name: 'Tech',
    description: 'Developer-focused monospace',
    popular: true,
  },
  academic: {
    name: 'Academic',
    description: 'For researchers and academics',
    popular: false,
  },
  simple: {
    name: 'Simple',
    description: 'Ultra-clean minimal',
    popular: false,
  },
  colorful: {
    name: 'Colorful',
    description: 'Vibrant modern design',
    popular: false,
  },
};

const DEFAULT_CUSTOMIZATION_TEMPLATE = {
  primaryColor: '#2563eb',
  secondaryColor: '#64748b',
  fontFamily: 'Inter, sans-serif',
  showIcons: true,
  layoutStyle: 'modern',
  accentStyle: 'line',
};

export const createDefaultCustomization = () => ({
  ...DEFAULT_CUSTOMIZATION_TEMPLATE,
});

export const getTemplateMeta = (key) => TEMPLATE_META[key] || null;

export const getTemplateName = (key) => {
  const meta = getTemplateMeta(key);
  if (meta?.name) return meta.name;
  if (typeof key === 'string' && key.length > 0) {
    return key.charAt(0).toUpperCase() + key.slice(1);
  }
  return 'Template';
};

export const getTemplateDescription = (key) => {
  const meta = getTemplateMeta(key);
  return meta?.description || '';
};

export const listTemplateIds = () => Object.keys(TEMPLATE_META);
