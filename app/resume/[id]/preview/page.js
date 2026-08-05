'use client';

import { use, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, FileText, Edit3 } from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';
import ExportButtons from '@/components/ExportButtons.jsx';
import ResumeRenderer from '@/components/ResumeRenderer.jsx';
import TemplateSelector from '@/components/TemplateSelector.jsx';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Layout, Sparkles } from 'lucide-react';
import { 
  createDefaultCustomization,
  getTemplateDescription,
  getTemplateName,
  listTemplateIds,
  DEFAULT_TEMPLATE_ID,
} from '@/lib/templateConfig.js';

export default function PreviewPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const {
    currentResume,
    selectedTemplate,
    setSelectedTemplate,
    updateCustomization,
    loadResume,
    saveResume,
  } = useResumeStore();
  const [isLoading, setIsLoading] = useState(true);
  const [customization, setCustomization] = useState(() => ({
    ...createDefaultCustomization(),
    ...(currentResume?.customization || {}),
  }));
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      loadResume(id);
      const timer = setTimeout(() => setIsLoading(false), 500);
      return () => clearTimeout(timer);
    } else {
      setIsLoading(false);
    }
  }, [id, loadResume]);

  useEffect(() => {
    if (currentResume?.customization) {
      setCustomization({
        ...createDefaultCustomization(),
        ...currentResume.customization,
      });
    }
  }, [currentResume?.customization]);

  const handleEdit = () => {
    router.push(`/resume/${id}/edit`);
  };

  const handleBackToDashboard = () => {
    router.push('/dashboard');
  };

  const handleCustomizationChange = (changes) => {
    setCustomization((prev) => {
      const next = {
        ...prev,
        ...changes,
      };
      updateCustomization(next);
      saveResume();
      return next;
    });
  };

  const handleTemplateSelect = (selectedId) => {
    const customizationPayload = selectedId === 'creative'
      ? customization
      : createDefaultCustomization();
    setSelectedTemplate(selectedId, customizationPayload);
    setCustomization({
      ...createDefaultCustomization(),
      ...customizationPayload,
    });
    saveResume();
    setIsTemplateModalOpen(false);
  };

  const templateOptions = useMemo(() => listTemplateIds(), []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">
            Loading resume...
          </p>
        </div>
      </div>
    );
  }

  if (!currentResume || !currentResume.id) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Resume Not Found</h2>
          <p className="text-gray-600 mb-4">The requested resume could not be found.</p>
          <Button onClick={handleBackToDashboard}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const templateId = selectedTemplate || currentResume.template || DEFAULT_TEMPLATE_ID;
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Button 
                variant="ghost" 
                onClick={handleBackToDashboard}
                className="mr-4"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <FileText className="h-6 w-6 text-blue-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">Resume Preview</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={handleEdit}>
                <Edit3 className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Template Selector and Export */}
          <div className="xl:col-span-1 space-y-6">
            {/* Template Selection Card */}
            <Card className="overflow-hidden border-2 border-blue-100 bg-gradient-to-b from-blue-50 to-white shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                 <div className="flex items-center gap-4 mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-600 flex items-center justify-center shadow-inner">
                       <Layout className="w-6 h-6" />
                    </div>
                    <div>
                       <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Current Template</div>
                       <h3 className="font-bold text-gray-900 text-lg leading-tight">{getTemplateName(templateId)}</h3>
                    </div>
                 </div>
                 <Button 
                   onClick={() => setIsTemplateModalOpen(true)} 
                   className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/20 py-6 font-bold text-md transition-all hover:scale-[1.02]"
                 >
                    <Sparkles className="w-5 h-5 mr-2" />
                    Change Template
                 </Button>
              </CardContent>
            </Card>

            <Dialog open={isTemplateModalOpen} onOpenChange={setIsTemplateModalOpen}>
              <DialogContent className="max-w-[95vw] w-full h-[90vh] p-0 overflow-hidden bg-white rounded-3xl border-0 shadow-2xl">
                <TemplateSelector 
                  resumeData={currentResume}
                  selectedTemplate={templateId}
                  onTemplateSelect={handleTemplateSelect}
                />
              </DialogContent>
            </Dialog>

            {/* Export Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Export Options</CardTitle>
                <CardDescription>
                  Download or print your resume
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ExportButtons
                  resumeData={currentResume}
                  templateId={templateId}
                  customization={customization}
                />
              </CardContent>
            </Card>

            {/* Customization Panel - Only show for creative template */}
            {templateId === 'creative' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Customize Template</CardTitle>
                  <CardDescription>
                    Personalize your creative template
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Primary Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Primary Color
                    </label>
                    <div className="flex gap-2">
                      {['#2563eb', '#7c3aed', '#dc2626', '#059669', '#d97706', '#0891b2'].map((color) => (
                        <button
                          key={color}
                          className={`w-8 h-8 rounded-full border-2 ${
                            customization.primaryColor === color ? 'border-gray-800' : 'border-gray-300'
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() => handleCustomizationChange({ primaryColor: color })}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Font Family */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Font Style
                    </label>
                    <select
                      value={customization.fontFamily}
                      onChange={(e) => handleCustomizationChange({ fontFamily: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="Inter, sans-serif">Modern (Inter)</option>
                      <option value="Georgia, serif">Classic (Georgia)</option>
                      <option value="'Roboto', sans-serif">Clean (Roboto)</option>
                    </select>
                  </div>

                  {/* Layout Style */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Layout Style
                    </label>
                    <select
                      value={customization.layoutStyle}
                      onChange={(e) => handleCustomizationChange({ layoutStyle: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="modern">Modern</option>
                      <option value="compact">Compact</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>

                  {/* Accent Style */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Accent Style
                    </label>
                    <select
                      value={customization.accentStyle}
                      onChange={(e) => handleCustomizationChange({ accentStyle: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="line">Line Accents</option>
                      <option value="box">Box Accents</option>
                      <option value="minimal">Minimal</option>
                    </select>
                  </div>

                  {/* Show Icons Toggle */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="showIcons"
                      checked={customization.showIcons}
                      onChange={(e) => handleCustomizationChange({ showIcons: e.target.checked })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <label htmlFor="showIcons" className="text-sm font-medium text-gray-700">
                      Show Icons
                    </label>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          {/* Resume Preview */}
          <div className="xl:col-span-3">
            <ResumeRenderer
              resume={currentResume}
              templateId={templateId}
              customization={customization}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
