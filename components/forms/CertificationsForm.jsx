'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, X, Award, Trash2 } from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';

const popularCertifications = {
  tech: [
    'AWS Certified Solutions Architect',
    'Google Cloud Professional',
    'Microsoft Azure Fundamentals',
    'Cisco CCNA',
    'CompTIA Security+',
    'Certified Kubernetes Administrator',
    'PMP (Project Management Professional)',
    'Scrum Master Certification',
  ],
  marketing: [
    'Google Ads Certification',
    'Google Analytics Certification',
    'HubSpot Inbound Marketing',
    'Facebook Blueprint Certification',
    'Hootsuite Social Media Marketing',
    'Salesforce Certified Administrator',
  ],
  finance: [
    'CPA (Certified Public Accountant)',
    'CFA (Chartered Financial Analyst)',
    'FRM (Financial Risk Manager)',
    'CISA (Certified Information Systems Auditor)',
  ],
  design: [
    'Adobe Certified Expert',
    'UX Design Certificate',
    'Google UX Design Certificate',
    'Figma Certification',
  ],
};

export default function CertificationsForm({ isLoading, isSaving }) {
  const { currentResume, updateCertifications } = useResumeStore();
  const [certifications, setCertifications] = useState(currentResume.certifications);
  const [newCertification, setNewCertification] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('tech');

  useEffect(() => {
    console.log("CertificationsForm: Store certifications data updated", currentResume.certifications);
    // Ensure we have valid data
    if (Array.isArray(currentResume.certifications)) {
      setCertifications(currentResume.certifications);
    } else {
      // Handle case where certifications might be null or undefined
      setCertifications([]);
      updateCertifications([]);
    }
  }, [currentResume.certifications]);

  const handleAddCertification = () => {
    if (!newCertification.trim()) return;
    
    const trimmedCert = newCertification.trim();
    if (!certifications.includes(trimmedCert)) {
      const updatedCerts = [...certifications, trimmedCert];
      setCertifications(updatedCerts);
      updateCertifications(updatedCerts);
    }
    setNewCertification('');
  };

  const handleRemoveCertification = (certToRemove) => {
    const updatedCerts = certifications.filter(cert => cert !== certToRemove);
    setCertifications(updatedCerts);
    updateCertifications(updatedCerts);
  };

  const handleAddPresetCertification = (cert) => {
    if (!certifications.includes(cert)) {
      const updatedCerts = [...certifications, cert];
      setCertifications(updatedCerts);
      updateCertifications(updatedCerts);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCertification();
    }
  };

  const filteredCertifications = popularCertifications[selectedCategory]?.filter(
    cert => !certifications.includes(cert)
  ) || [];

  return (
    <div className="space-y-6">
      {/* Current Certifications */}
      <div className="space-y-4">
        <Label className="text-lg font-medium">Your Certifications</Label>
        
        <div className="min-h-[100px] p-4 border-2 border-dashed border-gray-200 rounded-lg">
          {certifications.length === 0 ? (
            <p className="text-gray-500 text-center">No certifications added yet. Add certifications below.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {certifications.map((cert, index) => (
                <div
                  key={index}
                  className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium"
                >
                  <Award className="h-3 w-3" />
                  <span>{cert}</span>                  <Button
                    onClick={() => handleRemoveCertification(cert)}
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-green-200 rounded-full"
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

      {/* Add New Certification */}
      <div className="space-y-2">
        <Label htmlFor="newCertification">Add New Certification</Label>
        <div className="flex gap-2">          <Input
            id="newCertification"
            placeholder="Type certification name and press Enter or click Add"
            value={newCertification}
            onChange={(e) => setNewCertification(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading || isSaving}
          />
          <Button 
            onClick={handleAddCertification} 
            disabled={!newCertification.trim() || isLoading || isSaving}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </div>
      </div>

      {/* Popular Certifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Popular Certifications</CardTitle>
          <CardDescription>
            Click on any certification below to add it to your resume
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {Object.entries(popularCertifications).map(([key, _]) => (              <Button
                key={key}
                variant={selectedCategory === key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(key)}
                disabled={isLoading || isSaving}
                className="capitalize"
              >
                {key === 'tech' ? 'Technology' : key}
              </Button>
            ))}
          </div>

          {/* Certifications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filteredCertifications.map((cert, index) => (              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => handleAddPresetCertification(cert)}
                className="justify-start text-left h-auto py-2 px-3 hover:bg-green-50 hover:border-green-300"
                disabled={isLoading || isSaving}
              >
                <Plus className="h-3 w-3 mr-2 flex-shrink-0" />
                <span className="truncate">{cert}</span>
              </Button>
            ))}
          </div>

          {filteredCertifications.length === 0 && (
            <p className="text-center text-gray-500 py-4">
              All certifications from this category have been added!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            🏆 Certification Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-yellow-700">
            • <strong>Include expiration dates:</strong> Add validity periods for certifications that expire
          </p>
          <p className="text-sm text-yellow-700">
            • <strong>Prioritize relevance:</strong> Focus on certifications related to your target role
          </p>
          <p className="text-sm text-yellow-700">
            • <strong>Show progression:</strong> List advanced certifications that demonstrate career growth
          </p>
          <p className="text-sm text-yellow-700">
            • <strong>Include certification IDs:</strong> Add credential numbers for verification
          </p>
          <p className="text-sm text-yellow-700">
            • <strong>Keep them current:</strong> Remove expired certifications unless specifically relevant
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
