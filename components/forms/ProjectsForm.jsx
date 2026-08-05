'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, Folder, AlertCircle } from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';
import { createEmptyProject } from '@/types/resume.js';

export default function ProjectsForm({ isLoading, isSaving }) {
  const { currentResume, updateProjects } = useResumeStore();
  const [projects, setProjects] = useState(currentResume.projects);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    console.log("ProjectsForm: Store projects data updated", currentResume.projects);
    // Ensure we have valid data
    if (Array.isArray(currentResume.projects)) {
      setProjects(currentResume.projects);
    } else {
      // Handle case where projects might be null or undefined
      setProjects([]);
      updateProjects([]);
    }
  }, [currentResume.projects]);

  const handleAddProject = () => {
    const newProjects = [...projects, createEmptyProject()];
    setProjects(newProjects);
    updateProjects(newProjects);
  };

  const handleRemoveProject = (index) => {
    const newProjects = projects.filter((_, i) => i !== index);
    setProjects(newProjects);
    updateProjects(newProjects);
  };

  const handleProjectChange = (index, field, value) => {
    const newProjects = [...projects];
    newProjects[index] = { ...newProjects[index], [field]: value };
    setProjects(newProjects);
    updateProjects(newProjects);
    
    // Clear errors
    if (errors[`${index}-${field}`]) {
      setErrors(prev => ({ ...prev, [`${index}-${field}`]: '' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Projects</h3>
        <Button 
          onClick={handleAddProject} 
          variant="outline" 
          size="sm"
          disabled={isLoading || isSaving}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card className="text-center py-8">
          <CardContent>
            <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <CardTitle className="text-lg mb-2">No projects yet</CardTitle>
            <CardDescription className="mb-4">
              Showcase your personal projects, open-source contributions, or notable work
            </CardDescription>
            <Button 
              onClick={handleAddProject}
              disabled={isLoading || isSaving}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Project
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {projects.map((project, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    {project.name || `Project ${index + 1}`}
                  </CardTitle>                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveProject(index)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"                    disabled={isLoading || isSaving}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`name-${index}`}>Project Name</Label>                  <Input
                    id={`name-${index}`}
                    placeholder="E-commerce Mobile App"
                    value={project.name}
                    onChange={(e) => handleProjectChange(index, 'name', e.target.value)}
                    disabled={isLoading || isSaving}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`description-${index}`}>Description</Label>                  <Textarea
                    id={`description-${index}`}
                    placeholder="Describe the project, technologies used, your role, and key achievements..."
                    value={project.description}
                    onChange={(e) => handleProjectChange(index, 'description', e.target.value)}
                    rows={4}
                    disabled={isLoading || isSaving}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-purple-50 border-purple-200">
        <CardHeader>
          <CardTitle className="text-lg">💡 Project Ideas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-purple-700">
            • <strong>Personal websites or portfolios</strong> - Showcase your skills and work
          </p>
          <p className="text-sm text-purple-700">
            • <strong>Open-source contributions</strong> - GitHub projects you've contributed to
          </p>
          <p className="text-sm text-purple-700">
            • <strong>Mobile or web applications</strong> - Apps you've built from scratch
          </p>
          <p className="text-sm text-purple-700">
            • <strong>Data analysis projects</strong> - Research or analysis you've conducted
          </p>
          <p className="text-sm text-purple-700">
            • <strong>Volunteer work</strong> - Tech projects for nonprofits or community organizations
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
