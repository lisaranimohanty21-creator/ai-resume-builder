'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Mail, Phone, Linkedin, Github, AlertCircle } from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';
import { isValidEmail } from '@/lib/auth.js';

export default function PersonalInfoForm({ isLoading, isSaving }) {
  const { currentResume, updatePersonalInfo } = useResumeStore();
  const [formData, setFormData] = useState(currentResume.personalInfo || {});
  const [errors, setErrors] = useState({});
  // Update local form state whenever the store data changes
  useEffect(() => {
    console.log("PersonalInfoForm: Store data updated", currentResume.personalInfo);
    console.log("PersonalInfoForm: Full currentResume:", currentResume);
    
    // Safe handling of personal info data
    if (currentResume.personalInfo && typeof currentResume.personalInfo === 'object') {
      setFormData(currentResume.personalInfo);
    } else {
      console.warn("PersonalInfoForm: Invalid personalInfo data received:", currentResume.personalInfo);
      // Create a default empty object if personalInfo is invalid
      const emptyData = { name: '', email: '', phone: '', linkedin: '', github: '' };
      setFormData(emptyData);
      // Update the store with valid data
      updatePersonalInfo(emptyData);
    }
  }, [currentResume.personalInfo]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { ...formData, [name]: value };
    setFormData(updatedData);
    updatePersonalInfo(updatedData);
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (formData.linkedin && !isValidUrl(formData.linkedin)) {
      newErrors.linkedin = 'Please enter a valid LinkedIn URL';
    }

    if (formData.github && !isValidUrl(formData.github)) {
      newErrors.github = 'Please enter a valid GitHub URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleBlur = () => {
    validateForm();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Full Name */}
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Full Name *
          </Label>          <Input
            id="name"
            name="name"
            type="text"
            placeholder="John Doe"
            value={formData.name}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className={errors.name ? 'border-red-500' : ''}
            disabled={isLoading || isSaving}
          />
          {errors.name && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.name}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email Address *
          </Label>          <Input
            id="email"
            name="email"
            type="email"
            placeholder="john.doe@example.com"
            value={formData.email}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className={errors.email ? 'border-red-500' : ''}
            disabled={isLoading || isSaving}
          />
          {errors.email && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.email}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="phone" className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            Phone Number *
          </Label>          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+1 (555) 123-4567"
            value={formData.phone}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className={errors.phone ? 'border-red-500' : ''}
            disabled={isLoading || isSaving}
          />
          {errors.phone && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.phone}
            </p>
          )}
        </div>

        {/* LinkedIn */}
        <div className="space-y-2">
          <Label htmlFor="linkedin" className="flex items-center gap-2">
            <Linkedin className="h-4 w-4" />
            LinkedIn Profile (Optional)
          </Label>          <Input
            id="linkedin"
            name="linkedin"
            type="url"
            placeholder="https://linkedin.com/in/johndoe"
            value={formData.linkedin}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className={errors.linkedin ? 'border-red-500' : ''}
            disabled={isLoading || isSaving}
          />
          {errors.linkedin && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.linkedin}
            </p>
          )}
        </div>
      </div>

      {/* GitHub - Full Width */}
      <div className="space-y-2">
        <Label htmlFor="github" className="flex items-center gap-2">
          <Github className="h-4 w-4" />
          GitHub Profile (Optional)
        </Label>        <Input
          id="github"
          name="github"
          type="url"
          placeholder="https://github.com/johndoe"
          value={formData.github}
          onChange={handleInputChange}
          onBlur={handleBlur}
          className={errors.github ? 'border-red-500' : ''}
          disabled={isLoading || isSaving}
        />
        {errors.github && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="h-4 w-4" />
            {errors.github}
          </p>
        )}
      </div>

      {/* Tips Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            💡 Pro Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-blue-700">
            • Use your professional email address (avoid nicknames or casual emails)
          </p>
          <p className="text-sm text-blue-700">
            • Include your complete LinkedIn profile URL for better networking
          </p>
          <p className="text-sm text-blue-700">
            • For tech roles, adding your GitHub profile can showcase your coding projects
          </p>
          <p className="text-sm text-blue-700">
            • Make sure your phone number includes the area code
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
