'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, X, Sparkles, RefreshCw, Code, Wrench, Users, TrendingUp } from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';
import { generateSkills } from '@/lib/ai.js';

const skillCategories = {
  technical: {
    icon: <Code className="h-4 w-4" />,
    label: 'Technical Skills',
    examples: ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'AWS', 'Git', 'Docker'],
  },
  tools: {
    icon: <Wrench className="h-4 w-4" />,
    label: 'Tools & Software',
    examples: ['Adobe Creative Suite', 'Figma', 'Slack', 'Jira', 'Excel', 'Tableau', 'Salesforce'],
  },
  soft: {
    icon: <Users className="h-4 w-4" />,
    label: 'Soft Skills',
    examples: ['Leadership', 'Communication', 'Problem Solving', 'Team Collaboration', 'Critical Thinking'],
  },
  industry: {
    icon: <TrendingUp className="h-4 w-4" />,
    label: 'Industry Knowledge',
    examples: ['Digital Marketing', 'Financial Analysis', 'Project Management', 'Data Analysis', 'SEO'],
  },
};

export default function SkillsForm({ isLoading, isSaving }) {
  const { currentResume, updateSkills } = useResumeStore();
  const [skills, setSkills] = useState(currentResume.skills);
  const [newSkill, setNewSkill] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    console.log("SkillsForm: Store skills data updated", currentResume.skills);
    // Ensure we have valid data
    if (Array.isArray(currentResume.skills)) {
      setSkills(currentResume.skills);
    } else {
      // Handle case where skills might be null or undefined
      setSkills([]);
      updateSkills([]);
    }
  }, [currentResume.skills]);

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    
    const trimmedSkill = newSkill.trim();
    if (!skills.includes(trimmedSkill)) {
      const updatedSkills = [...skills, trimmedSkill];
      setSkills(updatedSkills);
      updateSkills(updatedSkills);
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    const updatedSkills = skills.filter(skill => skill !== skillToRemove);
    setSkills(updatedSkills);
    updateSkills(updatedSkills);
  };

  const handleAddPresetSkill = (skill) => {
    if (!skills.includes(skill)) {
      const updatedSkills = [...skills, skill];
      setSkills(updatedSkills);
      updateSkills(updatedSkills);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleGenerateAISkills = async () => {
    if (currentResume.experience.length === 0) {
      setError('Please add some work experience first to generate relevant skills.');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const industry = currentResume.experience[0]?.company || '';
      const aiSkills = await generateSkills(currentResume.experience, industry);
      
      // Add only skills that don't already exist
      const newSkills = aiSkills.filter(skill => !skills.includes(skill));
      const updatedSkills = [...skills, ...newSkills];
      
      setSkills(updatedSkills);
      updateSkills(updatedSkills);
    } catch (error) {
      console.error('Error generating skills:', error);
      setError('Unable to generate skills suggestions. Please try again later.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getFilteredExamples = () => {
    if (selectedCategory === 'all') {
      return Object.values(skillCategories).flatMap(cat => cat.examples);
    }
    return skillCategories[selectedCategory]?.examples || [];
  };

  const filteredExamples = getFilteredExamples().filter(skill => !skills.includes(skill));

  return (
    <div className="space-y-6">
      {/* Current Skills */}
      <div className="space-y-4">        <div className="flex items-center justify-between">
          <Label className="text-lg font-medium">Your Skills</Label>
          <Button
            onClick={handleGenerateAISkills}
            disabled={isGenerating || isLoading || isSaving}
            size="sm"
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
          >
            {isGenerating ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            {isGenerating ? 'Generating...' : 'AI Suggest'}
          </Button>
        </div>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        {/* Skills Display */}
        <div className="min-h-[100px] p-4 border-2 border-dashed border-gray-200 rounded-lg">
          {skills.length === 0 ? (
            <p className="text-gray-500 text-center">No skills added yet. Add skills below or use AI suggestions.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <div
                  key={index}
                  className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                >
                  <span>{skill}</span>                  <Button
                    onClick={() => handleRemoveSkill(skill)}
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-blue-200 rounded-full"
                    disabled={isLoading || isSaving}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add New Skill */}
      <div className="space-y-2">
        <Label htmlFor="newSkill">Add New Skill</Label>
        <div className="flex gap-2">          <Input
            id="newSkill"
            placeholder="Type a skill and press Enter or click Add"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}            onKeyPress={handleKeyPress}
            disabled={isLoading || isSaving}
          />
          <Button
            onClick={handleAddSkill} 
            disabled={!newSkill.trim() || isLoading || isSaving}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </div>
      </div>

      {/* Skill Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Popular Skills by Category</CardTitle>
          <CardDescription>
            Click on any skill below to add it to your resume
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory('all')}
              disabled={isLoading || isSaving}
            >
              All Categories
            </Button>
            {Object.entries(skillCategories).map(([key, category]) => (              <Button
                key={key}                variant={selectedCategory === key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(key)}
                className="flex items-center gap-2"
                disabled={isLoading || isSaving}
              >
                {category.icon}
                {category.label}
              </Button>
            ))}
          </div>

          {/* Skills Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {filteredExamples.map((skill, index) => (              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => handleAddPresetSkill(skill)}
                className="justify-start text-left h-auto py-2 px-3 hover:bg-blue-50 hover:border-blue-300"
                disabled={isLoading || isSaving}
              >
                <Plus className="h-3 w-3 mr-2 flex-shrink-0" />
                <span className="truncate">{skill}</span>
              </Button>
            ))}
          </div>

          {filteredExamples.length === 0 && (
            <p className="text-center text-gray-500 py-4">
              All skills from this category have been added!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Skills by Industry Examples */}
      <Card className="bg-green-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            🏢 Skills by Industry
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-green-800 mb-2">Technology:</h4>
              <p className="text-sm text-green-700">JavaScript, Python, React, AWS, Docker, Kubernetes, Machine Learning, Data Analysis</p>
            </div>
            <div>
              <h4 className="font-medium text-green-800 mb-2">Marketing:</h4>
              <p className="text-sm text-green-700">SEO, Google Analytics, Social Media Marketing, Content Strategy, Email Marketing, PPC</p>
            </div>
            <div>
              <h4 className="font-medium text-green-800 mb-2">Finance:</h4>
              <p className="text-sm text-green-700">Financial Modeling, Excel, Bloomberg Terminal, Risk Management, Financial Analysis, Accounting</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-green-800 mb-2">Design:</h4>
              <p className="text-sm text-green-700">Adobe Creative Suite, Figma, Sketch, UI/UX Design, Prototyping, User Research</p>
            </div>
            <div>
              <h4 className="font-medium text-green-800 mb-2">Sales:</h4>
              <p className="text-sm text-green-700">CRM Software, Lead Generation, Negotiation, Customer Relationship Management, Pipeline Management</p>
            </div>
            <div>
              <h4 className="font-medium text-green-800 mb-2">Healthcare:</h4>
              <p className="text-sm text-green-700">Patient Care, Medical Records, HIPAA Compliance, Clinical Documentation, Electronic Health Records</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            🎯 Skills Optimization Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-blue-700">
            • <strong>Match job descriptions:</strong> Include keywords from the job postings you're applying to
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Be specific:</strong> "React.js" is better than "Web Development"
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Mix hard and soft skills:</strong> Balance technical abilities with interpersonal skills
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Stay current:</strong> Include the latest technologies and trends in your field
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Prioritize relevance:</strong> List 10-15 most relevant skills rather than everything you know
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
