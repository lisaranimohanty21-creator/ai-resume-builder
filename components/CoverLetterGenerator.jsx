'use client';

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Loader2, 
  FileText, 
  Copy, 
  Check, 
  Download,
  Mail,
  Building2,
  Briefcase,
  Settings
} from 'lucide-react';
import { useNotificationStore } from '@/lib/notifications';
import { exportToWordFromNode } from '@/services/wordExporter';

const CoverLetterGenerator = ({ resumeData }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [tone, setTone] = useState('professional');
  const [isGenerating, setIsGenerating] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const { addNotification } = useNotificationStore();

  const handleGenerate = useCallback(async () => {
    if (!resumeData) {
      addNotification({ type: 'error', message: 'No resume data available' });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          resumeData, 
          jobDescription, 
          companyName, 
          position, 
          tone 
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Generation failed');
      }

      setCoverLetter(data.coverLetter);
      setShowPreview(true);
      addNotification({ type: 'success', message: 'Cover letter generated!' });
    } catch (error) {
      console.error('Cover letter generation error:', error);
      addNotification({ type: 'error', message: error.message || 'Failed to generate cover letter' });
    } finally {
      setIsGenerating(false);
    }
  }, [resumeData, jobDescription, companyName, position, tone, addNotification]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(coverLetter);
    addNotification({ type: 'success', message: 'Copied to clipboard!' });
  }, [coverLetter, addNotification]);

  const handleDownload = useCallback(async () => {
    try {
      // Create a simple text file download
      const blob = new Blob([coverLetter], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cover-letter-${companyName || 'company'}-${position || 'position'}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      addNotification({ type: 'success', message: 'Downloaded as text file' });
    } catch (error) {
      addNotification({ type: 'error', message: 'Download failed' });
    }
  }, [coverLetter, companyName, position, addNotification]);

  const handleDownloadWord = useCallback(async () => {
    try {
      // Create a simple Word document with the cover letter
      await exportToWordFromNode(null, `cover-letter-${companyName || 'company'}-${position || 'position'}`, {
        resumeData: {
          personalInfo: { name: resumeData.personalInfo?.name || 'Your Name' },
          summary: coverLetter,
        },
        templateId: 'template1',
      });
      addNotification({ type: 'success', message: 'Downloaded as Word document' });
    } catch (error) {
      console.error('Word export error:', error);
      addNotification({ type: 'error', message: 'Word download failed' });
    }
  }, [coverLetter, companyName, position, resumeData, addNotification]);

  const handleRegenerate = useCallback(() => {
    setCoverLetter('');
    setShowPreview(false);
  }, []);

  return (
    <Card className="border-purple-200 bg-purple-50">
      <CardHeader className="bg-purple-50 border-purple-200">
        <div className="flex items-center gap-2">
          <Mail className="w-5 h-5 text-purple-600" />
          <CardTitle className="text-lg">Cover Letter Generator</CardTitle>
        </div>
        <CardDescription>
          Generate a tailored cover letter for your target role
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Input Fields */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Building2 className="w-3 h-3" />
              Company Name
            </label>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Google, Microsoft, Acme Corp"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              Position Title
            </label>
            <Input
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="e.g., Senior Software Engineer"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Settings className="w-3 h-3" />
              Tone
            </label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select tone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="enthusiastic">Enthusiastic</SelectItem>
                <SelectItem value="confident">Confident</SelectItem>
                <SelectItem value="conversational">Conversational</SelectItem>
                <SelectItem value="formal">Formal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <FileText className="w-3 h-3" />
              Job Description (Optional)
            </label>
            <Textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here for better tailoring..."
              className="min-h-[100px] resize-y w-full"
              rows={4}
            />
            <p className="text-xs text-gray-500 mt-1">
              {jobDescription.length} characters
            </p>
          </div>
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGenerate}
          disabled={isGenerating || !companyName.trim() || !position.trim()}
          className="w-full bg-purple-600 hover:bg-purple-700"
          size="lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Cover Letter
            </>
          )}
        </Button>

        {/* Generated Cover Letter Preview */}
        {showPreview && coverLetter && (
          <div className="space-y-3 border-t border-purple-200 pt-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-purple-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Generated Cover Letter
              </h4>
              <Badge variant="secondary" className="text-xs">
                AI Generated
              </Badge>
            </div>

            <div className="bg-white border border-purple-200 rounded-lg p-4 max-h-96 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed font-sans">
                {coverLetter}
              </pre>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleCopy}
                variant="outline"
                className="flex-1 min-w-[120px]"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </Button>
              <Button
                onClick={handleDownload}
                variant="outline"
                className="flex-1 min-w-[120px]"
              >
                <Download className="w-4 h-4 mr-2" />
                Download .txt
              </Button>
              <Button
                onClick={handleDownloadWord}
                variant="outline"
                className="flex-1 min-w-[120px]"
              >
                <FileText className="w-4 h-4 mr-2" />
                Download .docx
              </Button>
              <Button
                onClick={handleRegenerate}
                variant="ghost"
                className="flex-1 min-w-[120px] text-purple-600 hover:text-purple-700"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Regenerate
              </Button>
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="p-3 bg-purple-100 border border-purple-200 rounded-lg">
          <h5 className="font-medium text-purple-800 mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Tips for Best Results
          </h5>
          <ul className="text-sm text-purple-700 space-y-1">
            <li>• Include the company name and exact position title</li>
            <li>• Paste the job description for better keyword matching</li>
            <li>• Choose a tone that matches the company culture</li>
            <li>• Review and personalize the generated letter before sending</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default CoverLetterGenerator;