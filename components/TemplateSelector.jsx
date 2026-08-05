import React, { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Check, Star, Layout, Palette, FileText, Code, 
  GraduationCap, Sparkles, TrendingUp, Shield, 
  Award, Zap, Search, Eye, ThumbsUp, Users, SlidersHorizontal
} from 'lucide-react';
import ResumeRenderer from './ResumeRenderer';

const TemplateSelector = ({ resumeData, onTemplateSelect, selectedTemplate = 'template1' }) => {
  const [previewTemplate, setPreviewTemplate] = useState(selectedTemplate);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredTemplate, setHoveredTemplate] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // All available templates with metadata and ATS scores
  const allTemplates = useMemo(() => [
    {
      id: 'template1',
      name: 'Professional',
      description: 'Clean, ATS-optimized layout with clear section hierarchy. Best for corporate roles.',
      category: 'professional',
      tags: ['ATS Friendly', 'Corporate', 'Classic'],
      icon: FileText,
      previewColor: '#2563eb',
      recommendedFor: ['Corporate', 'Finance', 'Legal'],
      atsScore: 98,
      popularity: 'high',
      recruiterPick: true,
    },
    {
      id: 'template2',
      name: 'Modern Timeline',
      description: 'Contemporary timeline-based design with visual hierarchy.',
      category: 'modern',
      tags: ['Timeline', 'Visual', 'Modern'],
      icon: Layout,
      previewColor: '#1e40af',
      recommendedFor: ['Tech', 'Marketing', 'Creative'],
      atsScore: 95,
      popularity: 'medium',
      recruiterPick: false,
    },
    {
      id: 'minimal',
      name: 'Minimal',
      description: 'Ultra-clean design focusing on typography and whitespace. Maximum readability.',
      category: 'minimal',
      tags: ['Clean', 'Typography', 'Minimalist'],
      icon: Palette,
      previewColor: '#374151',
      recommendedFor: ['Design', 'Writing', 'Academic'],
      atsScore: 97,
      popularity: 'high',
      recruiterPick: true,
    },
    {
      id: 'creative',
      name: 'Creative',
      description: 'Customizable modern design with color accents and flexible layouts.',
      category: 'creative',
      tags: ['Customizable', 'Colorful', 'Flexible'],
      icon: Sparkles,
      previewColor: '#7c3aed',
      recommendedFor: ['Creative', 'Design', 'Media'],
      atsScore: 88,
      popularity: 'medium',
      recruiterPick: false,
    },
    {
      id: 'modern',
      name: 'Modern Sidebar',
      description: 'Two-column layout with sidebar for skills/contact. Efficient space usage.',
      category: 'modern',
      tags: ['Two-Column', 'Sidebar', 'Compact'],
      icon: Layout,
      previewColor: '#0f766e',
      recommendedFor: ['Tech', 'Engineering', 'Data'],
      atsScore: 96,
      popularity: 'high',
      recruiterPick: true,
    },
    {
      id: 'executive',
      name: 'Executive',
      description: 'Bold, authoritative design with premium typography. For leadership roles.',
      category: 'professional',
      tags: ['Bold', 'Leadership', 'Premium'],
      icon: Star,
      previewColor: '#1a202c',
      recommendedFor: ['Executive', 'Director', 'VP'],
      atsScore: 94,
      popularity: 'medium',
      recruiterPick: false,
    },
    {
      id: 'tech',
      name: 'Tech',
      description: 'Developer-focused with monospace accents and code-style headers.',
      category: 'technical',
      tags: ['Monospace', 'Code Style', 'Technical'],
      icon: Code,
      previewColor: '#16a34a',
      recommendedFor: ['Software', 'DevOps', 'Data'],
      atsScore: 93,
      popularity: 'high',
      recruiterPick: true,
    },
    {
      id: 'academic',
      name: 'Academic',
      description: 'Traditional academic format with publications and research focus.',
      category: 'academic',
      tags: ['Research', 'Publications', 'Formal'],
      icon: GraduationCap,
      previewColor: '#1e3a8a',
      recommendedFor: ['Academia', 'Research', 'PhD'],
      atsScore: 96,
      popularity: 'low',
      recruiterPick: false,
    },
    {
      id: 'simple',
      name: 'Simple',
      description: 'Ultra-minimal single-column layout. Fast to scan, easy to customize.',
      category: 'minimal',
      tags: ['Simple', 'Fast', 'Single Column'],
      icon: FileText,
      previewColor: '#374151',
      recommendedFor: ['Entry Level', 'Internships'],
      atsScore: 99,
      popularity: 'high',
      recruiterPick: true,
    },
    {
      id: 'colorful',
      name: 'Colorful',
      description: 'Vibrant modern design with personality. For creative industries.',
      category: 'creative',
      tags: ['Vibrant', 'Personality', 'Modern'],
      icon: Palette,
      previewColor: '#db2777',
      recommendedFor: ['Creative', 'Marketing', 'Startups'],
      atsScore: 85,
      popularity: 'medium',
      recruiterPick: false,
    },
  ], []);

  const categories = [
    { id: 'all', label: 'All Templates', icon: Layout },
    { id: 'professional', label: 'Professional', icon: FileText },
    { id: 'modern', label: 'Modern', icon: Layout },
    { id: 'minimal', label: 'Minimal', icon: Palette },
    { id: 'creative', label: 'Creative', icon: Sparkles },
    { id: 'technical', label: 'Technical', icon: Code },
  ];

  const filteredTemplates = useMemo(() => {
    return allTemplates.filter(template => {
      const matchesCategory = activeCategory === 'all' || template.category === activeCategory;
      const matchesSearch = searchQuery === '' ||
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [allTemplates, activeCategory, searchQuery]);

  const previewTemplateMeta = useMemo(() =>
    allTemplates.find(t => t.id === previewTemplate) || allTemplates[0],
    [previewTemplate, allTemplates]
  );

  const handleTemplateClick = (templateId) => {
    if (previewTemplate === templateId) {
      onTemplateSelect(templateId);
      return;
    }
    
    setIsTransitioning(true);
    setTimeout(() => {
      setPreviewTemplate(templateId);
      setIsTransitioning(false);
    }, 200);
  };

  const getATSScoreColor = (score) => {
    if (score >= 95) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 90) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (score >= 85) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  return (
    <div className="w-full h-full flex flex-col lg:flex-row bg-[#fafcff]">
      {/* Left Panel: Template Selection */}
      <div className="w-full lg:w-3/5 p-6 lg:p-8 overflow-y-auto border-r border-gray-100">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">
            Select a Template
          </h1>
          <p className="text-gray-500 mb-8">
            Choose from our collection of premium, recruiter-approved designs.
          </p>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates..."
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm text-sm"
              />
            </div>
            <Button variant="outline" className="hidden sm:flex gap-2 h-[46px] rounded-xl bg-white">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </Button>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2 mb-8 pb-2 overflow-x-auto no-scrollbar">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                    isActive 
                      ? 'bg-gray-900 text-white shadow-md' 
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-20">
          {filteredTemplates.map((template) => {
            const isSelected = selectedTemplate === template.id;
            const isPreview = previewTemplate === template.id;
            const Icon = template.icon;

            return (
              <div
                key={template.id}
                onClick={() => handleTemplateClick(template.id)}
                onMouseEnter={() => setHoveredTemplate(template.id)}
                onMouseLeave={() => setHoveredTemplate(null)}
                className={`group relative rounded-3xl p-1 transition-all duration-500 cursor-pointer ${
                  isSelected 
                    ? 'bg-gradient-to-br from-blue-500 to-indigo-500 shadow-xl shadow-blue-500/25 scale-[1.02]' 
                    : isPreview
                      ? 'bg-gray-900 shadow-lg scale-[1.01]'
                      : 'bg-white border border-gray-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/10'
                }`}
              >
                <div className={`h-full rounded-[22px] overflow-hidden ${isSelected || isPreview ? 'bg-white/95 backdrop-blur-xl' : 'bg-white'}`}>
                  {/* Top Preview Area */}
                  <div className="h-40 bg-gradient-to-br from-gray-50 to-gray-100 relative border-b border-gray-100/50">
                    <div className="absolute inset-0 opacity-20" style={{ background: `linear-gradient(135deg, ${template.previewColor}20, ${template.previewColor}05)` }} />
                    
                    {/* Floating Badges */}
                    <div className="absolute top-3 w-full px-3 flex justify-between items-start z-10">
                      <div className="flex gap-2">
                        {template.recruiterPick && (
                          <div className="flex items-center gap-1 px-2.5 py-1 bg-white/90 backdrop-blur-md shadow-sm rounded-full text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                            <ThumbsUp className="w-3 h-3" /> Pick
                          </div>
                        )}
                        {template.popularity === 'high' && (
                          <div className="flex items-center gap-1 px-2.5 py-1 bg-white/90 backdrop-blur-md shadow-sm rounded-full text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                            <Star className="w-3 h-3 fill-current" /> Hot
                          </div>
                        )}
                      </div>
                      
                      <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/90 backdrop-blur-md shadow-sm ${
                        template.atsScore >= 95 ? 'text-emerald-600' : 'text-blue-600'
                      }`}>
                        <Shield className="w-3 h-3" /> {template.atsScore}% ATS
                      </div>
                    </div>

                    <div className="absolute inset-0 overflow-hidden bg-gray-200/50 flex items-start justify-center pt-2">
                      <div 
                        className="origin-top pointer-events-none transition-all duration-500 group-hover:scale-[0.45]"
                        style={{ width: '800px', transform: 'scale(0.42)' }}
                      >
                        <div className="bg-white shadow-md">
                          <ResumeRenderer resume={resumeData} templateId={template.id} />
                        </div>
                      </div>
                      
                      {/* Gradient overlay to make text readable and blend edges */}
                      <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/20 to-transparent pointer-events-none" />
                    </div>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gray-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                      <Button variant="secondary" className="rounded-full font-bold shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                        <Eye className="w-4 h-4 mr-2" /> Live Preview
                      </Button>
                    </div>
                  </div>

                  {/* Info Area */}
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className={`font-black text-lg ${isSelected ? 'text-blue-600' : 'text-gray-900'}`}>
                        {template.name}
                      </h3>
                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center shadow-sm">
                          <Check className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                      {template.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {template.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-[10px] font-semibold uppercase tracking-wider">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredTemplates.length === 0 && (
            <div className="col-span-full text-center py-20">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">No templates found</h3>
              <p className="text-gray-500">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Live Preview & Details */}
      <div className="w-full lg:w-2/5 bg-gray-100 relative hidden lg:flex flex-col shadow-inner">
        {/* Sticky Header inside Preview */}
        <div className="absolute top-0 left-0 w-full z-20 bg-white/70 backdrop-blur-xl border-b border-gray-200/50 p-6 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Live Preview
            </h3>
            <p className="text-xs font-medium text-gray-500">{previewTemplateMeta.name} Template</p>
          </div>
          <Button 
            onClick={() => onTemplateSelect(previewTemplate)}
            className="bg-gray-900 hover:bg-gray-800 text-white rounded-full shadow-lg transition-transform hover:scale-105"
          >
            Use Template
          </Button>
        </div>

        {/* Live Preview Container */}
        <div className="flex-1 overflow-hidden relative pt-24 pb-8 flex items-center justify-center perspective-1000">
          <div className={`w-full h-full flex items-center justify-center transition-all duration-300 transform ${isTransitioning ? 'opacity-0 scale-95 translate-y-4' : 'opacity-100 scale-100 translate-y-0'}`}>
            <div className="bg-white rounded border border-gray-200 shadow-2xl overflow-y-auto w-[400px] h-full max-h-[600px] relative group hide-scrollbar">
              <div 
                className="origin-top-left pointer-events-auto"
                style={{ width: '800px', transform: 'scale(0.5)', marginBottom: '-50%' }}
              >
                <ResumeRenderer resume={resumeData} templateId={previewTemplate} />
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom Details Panel */}
        <div className="bg-white/80 backdrop-blur-xl border-t border-gray-200/50 p-6 z-20">
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 rounded-2xl border ${getATSScoreColor(previewTemplateMeta.atsScore)}`}>
              <div className="text-xs font-bold uppercase tracking-wider mb-1">ATS Match Score</div>
              <div className="text-3xl font-black">{previewTemplateMeta.atsScore}%</div>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
              <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Best For</div>
              <div className="text-sm font-semibold text-gray-900 leading-tight">
                {previewTemplateMeta.recommendedFor.join(', ')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateSelector;
