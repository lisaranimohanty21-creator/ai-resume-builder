'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Plus, 
  Trash2, 
  Building, 
  Calendar, 
  Sparkles, 
  GripVertical,
  AlertCircle,
  RefreshCw,
  XCircle
} from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';
import { createEmptyExperience } from '@/types/resume.js';
import BulletPointHelper from '../BulletPointHelper';

export default function ExperienceForm({ isLoading, isSaving }) {
  const { currentResume, updateExperience } = useResumeStore();
  const [experiences, setExperiences] = useState(currentResume.experience);
  const [expandedIndex, setExpandedIndex] = useState(0);
  const [generatingForIndex, setGeneratingForIndex] = useState(-1);
  const [errors, setErrors] = useState({});
  const abortControllerRef = useRef(null);

  useEffect(() => {
    // Ensure we have valid data
    if (Array.isArray(currentResume.experience)) {
      setExperiences(currentResume.experience);
      // Only add empty experience if the array is empty
      if (currentResume.experience.length === 0) {
        const newExperience = createEmptyExperience();
        setExperiences([newExperience]);
        updateExperience([newExperience]);
      }
    } else {
      // Handle case where experience might be null or undefined
      const newExperience = [createEmptyExperience()];
      setExperiences(newExperience);
      updateExperience(newExperience);
    }
  }, [currentResume.experience]);

  const handleAddExperience = () => {
    const newExperiences = [...experiences, createEmptyExperience()];
    setExperiences(newExperiences);
    updateExperience(newExperiences);
    setExpandedIndex(newExperiences.length - 1);
  };

  const handleRemoveExperience = (index) => {
    if (experiences.length === 1) return;
    const newExperiences = experiences.filter((_, i) => i !== index);
    setExperiences(newExperiences);
    updateExperience(newExperiences);
    if (expandedIndex >= newExperiences.length) {
      setExpandedIndex(Math.max(0, newExperiences.length - 1));
    }
  };

  const handleExperienceChange = (index, field, value) => {
    const newExperiences = [...experiences];
    newExperiences[index] = { ...newExperiences[index], [field]: value };
    setExperiences(newExperiences);
    updateExperience(newExperiences);
    
    // Clear errors
    if (errors[`${index}-${field}`]) {
      setErrors(prev => ({ ...prev, [`${index}-${field}`]: '' }));
    }
  };

  const handleBulletChange = (expIndex, bulletIndex, value) => {
    const newExperiences = [...experiences];
    newExperiences[expIndex].bullets[bulletIndex] = value;
    setExperiences(newExperiences);
    updateExperience(newExperiences);
  };

  const handleAddBullet = (expIndex) => {
    const newExperiences = [...experiences];
    newExperiences[expIndex].bullets.push('');
    setExperiences(newExperiences);
    updateExperience(newExperiences);
  };

  const handleRemoveBullet = (expIndex, bulletIndex) => {
    if (experiences[expIndex].bullets.length === 1) return;
    const newExperiences = [...experiences];
    newExperiences[expIndex].bullets = newExperiences[expIndex].bullets.filter((_, i) => i !== bulletIndex);
    setExperiences(newExperiences);
    updateExperience(newExperiences);
  };

  const handleGenerateAIBullets = async (index) => {
    const experience = experiences[index];
    if (!experience.role || !experience.company) {
      setErrors({ [`${index}-ai`]: 'Please fill in role and company first' });
      return;
    }

    if (generatingForIndex === index && abortControllerRef.current) {
      abortControllerRef.current.abort();
      setGeneratingForIndex(-1);
      return;
    }

    setGeneratingForIndex(index);
    setErrors(prev => ({ ...prev, [`${index}-ai`]: '' }));
    abortControllerRef.current = new AbortController();

    try {
      const prompt = `Generate 4-5 professional, ATS-optimized bullet points for this role:
Role: ${experience.role}
Company: ${experience.company}
Responsibilities/Notes: ${experience.bullets.join('. ') || 'Not specified'}

Guidelines:
- Start with strong action verbs (Led, Developed, Implemented, Achieved, etc.)
- Include quantifiable results where possible (percentages, numbers)
- Focus on impact and achievements, not just duties
- Keep each bullet point to 1-2 lines
- Return ONLY the bullet points, one per line, without any bullet symbols or numbers or markdown.`;

      const response = await fetch('/api/generate/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) throw new Error('Stream failed');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamedText = '';

      setExperiences(prev => {
        const next = [...prev];
        next[index].bullets = [''];
        return next;
      });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        streamedText += chunk;
        
        const bullets = streamedText
          .split('\n')
          .map(b => b.replace(/^[-*•]/, '').trim()) // Remove generic bullet symbols if the AI still included them
          .filter(b => b.length > 0);
        
        setExperiences(prev => {
          const next = [...prev];
          next[index].bullets = bullets.length ? bullets : [''];
          return next;
        });
      }

      setExperiences(prev => {
        updateExperience(prev);
        return prev;
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('AI Generation cancelled');
      } else {
        console.error('Error generating bullet points:', error);
        setErrors(prev => ({ 
          ...prev, 
          [`${index}-ai`]: 'Unable to generate bullet points. Please try again later.' 
        }));
      }
    } finally {
      setGeneratingForIndex(-1);
      abortControllerRef.current = null;
    }
  };

  const validateExperience = (exp, index) => {
    const newErrors = {};
    
    if (!exp.role.trim()) {
      newErrors[`${index}-role`] = 'Job title is required';
    }
    if (!exp.company.trim()) {
      newErrors[`${index}-company`] = 'Company name is required';
    }
    if (!exp.start.trim()) {
      newErrors[`${index}-start`] = 'Start date is required';
    }
    
    return newErrors;
  };

  const formatExperienceTitle = (exp, index) => {
    if (exp.role && exp.company) {
      return `${exp.role} at ${exp.company}`;
    } else if (exp.role) {
      return exp.role;
    } else if (exp.company) {
      return exp.company;
    }
    return `Experience ${index + 1}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Work Experience</h3>
        <Button 
          onClick={handleAddExperience} 
          variant="outline" 
          size="sm"
          disabled={isLoading || isSaving}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Experience
        </Button>
      </div>

      <div className="space-y-4">
        {experiences.map((experience, index) => (
          <Card key={index} className="relative">
            <CardHeader 
              className="cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setExpandedIndex(expandedIndex === index ? -1 : index)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <GripVertical className="h-5 w-5 text-gray-400" />
                  <div>
                    <CardTitle className="text-lg">
                      {formatExperienceTitle(experience, index)}
                    </CardTitle>
                    {experience.start && (
                      <CardDescription>
                        {experience.start} - {experience.end || 'Present'}
                      </CardDescription>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {experiences.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveExperience(index);
                      }}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      disabled={isLoading || isSaving}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>

            {expandedIndex === index && (
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`role-${index}`} className="flex items-center gap-2">
                      <Building className="h-4 w-4" />
                      Job Title *
                    </Label>
                    <Input
                      id={`role-${index}`}
                      placeholder="Software Engineer"
                      value={experience.role}
                      onChange={(e) => handleExperienceChange(index, 'role', e.target.value)}
                      className={errors[`${index}-role`] ? 'border-red-500' : ''}
                      disabled={isLoading || isSaving}
                    />
                    {errors[`${index}-role`] && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors[`${index}-role`]}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`company-${index}`}>Company Name *</Label>
                    <Input
                      id={`company-${index}`}
                      placeholder="Tech Corp Inc."
                      value={experience.company}
                      onChange={(e) => handleExperienceChange(index, 'company', e.target.value)}
                      className={errors[`${index}-company`] ? 'border-red-500' : ''}
                      disabled={isLoading || isSaving}
                    />
                    {errors[`${index}-company`] && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors[`${index}-company`]}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`start-${index}`} className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Start Date *
                    </Label>
                    <Input
                      id={`start-${index}`}
                      type="month"
                      value={experience.start}
                      onChange={(e) => handleExperienceChange(index, 'start', e.target.value)}
                      className={errors[`${index}-start`] ? 'border-red-500' : ''}
                      disabled={isLoading || isSaving}
                    />
                    {errors[`${index}-start`] && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors[`${index}-start`]}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`end-${index}`}>End Date</Label>
                    <Input
                      id={`end-${index}`}
                      type="month"
                      placeholder="Leave empty if current"
                      value={experience.end}
                      onChange={(e) => handleExperienceChange(index, 'end', e.target.value)}
                      disabled={isLoading || isSaving}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-medium">Achievements & Responsibilities</Label>
                    <Button
                      onClick={() => handleGenerateAIBullets(index)}
                      disabled={isLoading || isSaving}
                      size="sm"
                      className={`transition-all ${generatingForIndex === index ? 'bg-red-500 hover:bg-red-600' : 'bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600'}`}
                    >
                      {generatingForIndex === index ? (
                        <>
                          <XCircle className="h-4 w-4 mr-2" />
                          Stop Generating
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          AI Generate
                        </>
                      )}
                    </Button>
                  </div>

                  {errors[`${index}-ai`] && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors[`${index}-ai`]}
                    </p>
                  )}

                  <div className={`space-y-3 relative ${generatingForIndex === index ? 'opacity-80' : ''}`}>
                    {generatingForIndex === index && (
                       <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-400 via-blue-500 to-purple-400 bg-[length:200%_100%] animate-[shimmer_2s_infinite] rounded" />
                    )}
                    {experience.bullets.map((bullet, bulletIndex) => (
                      <div key={bulletIndex} className="flex items-start gap-2">
                        <span className="text-gray-400 mt-2">•</span>
                        <div className="flex-1 relative">
                          <Textarea
                            placeholder="Describe your achievement or responsibility with quantifiable results when possible..."
                            value={bullet}
                            onChange={(e) => handleBulletChange(index, bulletIndex, e.target.value)}
                            rows={2}
                            className={`resize-none ${generatingForIndex === index ? 'border-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.2)] transition-shadow duration-300' : ''}`}
                            disabled={isLoading || isSaving}
                          />
                          {generatingForIndex === index && bulletIndex === experience.bullets.length - 1 && (
                            <span className="absolute bottom-3 right-3 w-2 h-4 bg-blue-500 animate-pulse" />
                          )}
                          <BulletPointHelper bullet={bullet} onImprove={(improved) => handleBulletChange(index, bulletIndex, improved)} />
                        </div>
                        <div className="flex flex-col gap-2 mt-1">
                          {experience.bullets.length > 1 && (
                            <Button
                              onClick={() => handleRemoveBullet(index, bulletIndex)}
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                              disabled={generatingForIndex === index || isLoading || isSaving}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button
                    onClick={() => handleAddBullet(index)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={generatingForIndex === index || isLoading || isSaving}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Achievement
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            💼 Experience Writing Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-blue-700">
            • <strong>Use action verbs:</strong> Start each bullet with strong verbs like "Led," "Developed," "Increased"
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Quantify results:</strong> Include numbers, percentages, and specific outcomes whenever possible
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Focus on achievements:</strong> Highlight what you accomplished, not just what you did
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Use keywords:</strong> Include industry-specific terms that match job descriptions
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Be concise:</strong> Aim for 1-2 lines per bullet point for better readability
          </p>
        </CardContent>
      </Card>
      
      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
