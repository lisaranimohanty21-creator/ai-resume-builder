'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, FileText, AlertCircle } from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';
import { createEmptyCustomSection } from '@/types/resume.js';

const sectionSuggestions = [
  {
    title: 'Languages',
    content: 'English (Native), Spanish (Fluent), French (Intermediate)',
    description: 'List languages you speak and your proficiency level'
  },
  {
    title: 'Publications',
    content: 'Smith, J. (2023). "Machine Learning in Healthcare". Journal of AI Research, Vol 15.',
    description: 'Academic papers, articles, or books you\'ve published'
  },
  {
    title: 'Awards & Honors',
    content: 'Employee of the Year (2023), Dean\'s List (2020-2022), Innovation Award (2021)',
    description: 'Recognition and achievements you\'ve received'
  },
  {
    title: 'Volunteer Experience',
    content: 'Food Bank Volunteer - Organized weekly food distribution for 200+ families (2022-Present)',
    description: 'Community service and volunteer work'
  },
  {
    title: 'Professional Memberships',
    content: 'IEEE Member, ACM Professional Member, Local Chamber of Commerce',
    description: 'Professional organizations you belong to'
  },
  {
    title: 'Conferences & Speaking',
    content: 'TechCon 2023 Speaker - "The Future of AI in Business", Attended AWS re:Invent 2022',
    description: 'Conferences attended or presentations given'
  },
];

export default function CustomSectionsForm({ isLoading, isSaving }) {
  const { currentResume, updateCustomSections } = useResumeStore();
  const [customSections, setCustomSections] = useState(currentResume.customSections);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    console.log("CustomSectionsForm: Store customSections data updated", currentResume.customSections);
    // Ensure we have valid data
    if (Array.isArray(currentResume.customSections)) {
      setCustomSections(currentResume.customSections);
    } else {
      // Handle case where customSections might be null or undefined
      setCustomSections([]);
      updateCustomSections([]);
    }
  }, [currentResume.customSections]);

  const handleAddCustomSection = () => {
    const newSections = [...customSections, createEmptyCustomSection()];
    setCustomSections(newSections);
    updateCustomSections(newSections);
  };

  const handleRemoveCustomSection = (index) => {
    const newSections = customSections.filter((_, i) => i !== index);
    setCustomSections(newSections);
    updateCustomSections(newSections);
  };

  const handleSectionChange = (index, field, value) => {
    const newSections = [...customSections];
    newSections[index] = { ...newSections[index], [field]: value };
    setCustomSections(newSections);
    updateCustomSections(newSections);
    
    // Clear errors
    if (errors[`${index}-${field}`]) {
      setErrors(prev => ({ ...prev, [`${index}-${field}`]: '' }));
    }
  };

  const handleUseSuggestion = (suggestion) => {
    const newSections = [...customSections, suggestion];
    setCustomSections(newSections);
    updateCustomSections(newSections);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Custom Sections</h3>
        <Button 
          onClick={handleAddCustomSection} 
          variant="outline" 
          size="sm"
          disabled={isLoading || isSaving}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Section
        </Button>
      </div>

      {customSections.length === 0 ? (
        <Card className="text-center py-8">
          <CardContent>
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <CardTitle className="text-lg mb-2">No custom sections yet</CardTitle>
            <CardDescription className="mb-4">
              Add additional sections to highlight other aspects of your background
            </CardDescription>
            <Button 
              onClick={handleAddCustomSection}
              disabled={isLoading || isSaving}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Section
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {customSections.map((section, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    {section.title || `Custom Section ${index + 1}`}
                  </CardTitle>                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveCustomSection(index)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    disabled={isLoading || isSaving}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`title-${index}`}>Section Title</Label>                  <Input
                    id={`title-${index}`}
                    placeholder="Languages, Awards, Publications, etc."
                    value={section.title}
                    onChange={(e) => handleSectionChange(index, 'title', e.target.value)}
                    disabled={isLoading || isSaving}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`content-${index}`}>Content</Label>                  <Textarea
                    id={`content-${index}`}
                    placeholder="Describe the content for this section..."
                    value={section.content}
                    onChange={(e) => handleSectionChange(index, 'content', e.target.value)}
                    rows={4}
                    disabled={isLoading || isSaving}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Section Suggestions */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            💡 Section Suggestions
          </CardTitle>
          <CardDescription>
            Click on any suggestion below to add it as a starting point
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {sectionSuggestions.map((suggestion, index) => (
            <div key={index} className="p-4 bg-white rounded-lg border border-indigo-200 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="font-medium text-indigo-900 mb-1">{suggestion.title}</h4>
                  <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                  <p className="text-sm text-gray-800 italic">{suggestion.content}</p>
                </div>                <Button
                  onClick={() => handleUseSuggestion(suggestion)}
                  size="sm"
                  variant="outline"
                  className="flex-shrink-0"
                  disabled={isLoading || isSaving}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Use
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            📋 Custom Section Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-blue-700">
            • <strong>Keep it relevant:</strong> Only add sections that strengthen your candidacy
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Be strategic:</strong> Consider what the employer values most
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Quantify when possible:</strong> Include numbers, dates, and specific achievements
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Maintain consistency:</strong> Use the same formatting style as other sections
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Prioritize placement:</strong> More important sections should appear earlier
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
