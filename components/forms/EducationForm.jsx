'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, GraduationCap, Calendar, AlertCircle } from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';
import { createEmptyEducation } from '@/types/resume.js';

export default function EducationForm({ isLoading, isSaving }) {
  const { currentResume, updateEducation } = useResumeStore();
  const [education, setEducation] = useState(currentResume.education);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    console.log("EducationForm: Store education data updated", currentResume.education);
    // Ensure we have valid data
    if (Array.isArray(currentResume.education)) {
      setEducation(currentResume.education);
      // Only add empty education if the array is empty
      if (currentResume.education.length === 0) {
        const newEducation = createEmptyEducation();
        setEducation([newEducation]);
        updateEducation([newEducation]);
      }
    } else {
      // Handle case where education might be null or undefined
      const newEducation = [createEmptyEducation()];
      setEducation(newEducation);
      updateEducation(newEducation);
    }
  }, [currentResume.education]);

  const handleAddEducation = () => {
    const newEducation = [...education, createEmptyEducation()];
    setEducation(newEducation);
    updateEducation(newEducation);
  };

  const handleRemoveEducation = (index) => {
    if (education.length === 1) return;
    const newEducation = education.filter((_, i) => i !== index);
    setEducation(newEducation);
    updateEducation(newEducation);
  };

  const handleEducationChange = (index, field, value) => {
    const newEducation = [...education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setEducation(newEducation);
    updateEducation(newEducation);
    
    // Clear errors
    if (errors[`${index}-${field}`]) {
      setErrors(prev => ({ ...prev, [`${index}-${field}`]: '' }));
    }
  };

  const validateEducation = (edu, index) => {
    const newErrors = {};
    
    if (!edu.school.trim()) {
      newErrors[`${index}-school`] = 'School name is required';
    }
    if (!edu.degree.trim()) {
      newErrors[`${index}-degree`] = 'Degree is required';
    }
    if (!edu.year.trim()) {
      newErrors[`${index}-year`] = 'Year is required';
    }
    
    return newErrors;
  };

  const formatEducationTitle = (edu, index) => {
    if (edu.degree && edu.school) {
      return `${edu.degree} from ${edu.school}`;
    } else if (edu.degree) {
      return edu.degree;
    } else if (edu.school) {
      return edu.school;
    }
    return `Education ${index + 1}`;
  };

  return (
    <div className="space-y-6">
      {/* Add New Education Button */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Education</h3>
        <Button 
          onClick={handleAddEducation} 
          variant="outline" 
          size="sm"
          disabled={isLoading || isSaving}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Education
        </Button>
      </div>

      {/* Education Cards */}
      <div className="space-y-4">
        {education.map((edu, index) => (
          <Card key={index} className="relative">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-5 w-5 text-blue-600" />
                  <div>
                    <CardTitle className="text-lg">
                      {formatEducationTitle(edu, index)}
                    </CardTitle>
                    {edu.year && (
                      <CardDescription>
                        Graduated: {edu.year}
                      </CardDescription>
                    )}
                  </div>
                </div>
                {education.length > 1 && (                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveEducation(index)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    disabled={isLoading || isSaving}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* School Name */}
                <div className="space-y-2">
                  <Label htmlFor={`school-${index}`} className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    School/University *
                  </Label>                  <Input
                    id={`school-${index}`}
                    placeholder="University of California, Berkeley"
                    value={edu.school}
                    onChange={(e) => handleEducationChange(index, 'school', e.target.value)}
                    className={errors[`${index}-school`] ? 'border-red-500' : ''}
                    disabled={isLoading || isSaving}
                  />
                  {errors[`${index}-school`] && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors[`${index}-school`]}
                    </p>
                  )}
                </div>

                {/* Degree */}
                <div className="space-y-2">
                  <Label htmlFor={`degree-${index}`}>Degree *</Label>                  <Input
                    id={`degree-${index}`}
                    placeholder="Bachelor of Science in Computer Science"
                    value={edu.degree}
                    onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                    className={errors[`${index}-degree`] ? 'border-red-500' : ''}
                    disabled={isLoading || isSaving}
                  />
                  {errors[`${index}-degree`] && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors[`${index}-degree`]}
                    </p>
                  )}
                </div>

                {/* Graduation Year */}
                <div className="space-y-2">
                  <Label htmlFor={`year-${index}`} className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Graduation Year *
                  </Label>                  <Input
                    id={`year-${index}`}
                    type="number"
                    min="1950"
                    max="2030"
                    placeholder="2024"
                    value={edu.year}
                    onChange={(e) => handleEducationChange(index, 'year', e.target.value)}                    className={errors[`${index}-year`] ? 'border-red-500' : ''}
                    disabled={isLoading || isSaving}
                  />
                  {errors[`${index}-year`] && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors[`${index}-year`]}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Common Degree Examples */}
      <Card className="bg-green-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            🎓 Common Degree Examples
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium text-green-800">Undergraduate Degrees:</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Bachelor of Science (B.S.) in Computer Science</li>
              <li>• Bachelor of Arts (B.A.) in Business Administration</li>
              <li>• Bachelor of Engineering (B.E.) in Mechanical Engineering</li>
              <li>• Bachelor of Science in Marketing</li>
            </ul>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium text-green-800">Graduate Degrees:</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Master of Business Administration (MBA)</li>
              <li>• Master of Science (M.S.) in Data Science</li>
              <li>• Master of Arts (M.A.) in Psychology</li>
              <li>• Doctor of Philosophy (Ph.D.) in Physics</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            📚 Education Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-blue-700">
            • <strong>List in reverse chronological order:</strong> Most recent education first
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Include relevant coursework:</strong> For recent graduates or career changers
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Add honors and achievements:</strong> GPA (if 3.5+), Dean's List, Cum Laude, etc.
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Use full institution names:</strong> Avoid abbreviations for better ATS recognition
          </p>
          <p className="text-sm text-blue-700">
            • <strong>Include location:</strong> City and state of the institution
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
