'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, RefreshCw, Copy, Check, AlertCircle, XCircle } from 'lucide-react';
import { useResumeStore } from '@/lib/store.js';
import BulletPointHelper from '../BulletPointHelper';

export default function SummaryForm({ isLoading, isSaving }) {
  const { currentResume, updateSummary } = useResumeStore();
  const [summary, setSummary] = useState(currentResume.summary || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSuggestions, setGeneratedSuggestions] = useState([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const abortControllerRef = useRef(null);

  // Update local form state whenever the store data changes
  useEffect(() => {
    if (typeof currentResume.summary === 'string') {
      setSummary(currentResume.summary);
    } else {
      setSummary('');
      updateSummary('');
    }
  }, [currentResume.summary]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSummary(value);
    updateSummary(value);
    setError('');
  };

  const handleGenerateAI = async () => {
    if (!currentResume.personalInfo.name || currentResume.experience.length === 0) {
      setError('Please fill in your personal info and at least one work experience to generate an AI summary.');
      return;
    }

    if (isGenerating && abortControllerRef.current) {
      // Handle cancellation
      abortControllerRef.current.abort();
      setIsGenerating(false);
      return;
    }

    setIsGenerating(true);
    setError('');
    setGeneratedSuggestions(['']); // Initialize empty suggestion for streaming
    
    abortControllerRef.current = new AbortController();
    
    const prompt = `Write a professional, ATS-optimized resume summary targeting a professional role. 
    Profile:
    - Name: ${currentResume.personalInfo.name}
    - Experience: ${currentResume.experience.map(exp => `${exp.role} at ${exp.company}`).join(', ')}
    - Key Skills: ${currentResume.skills?.slice(0, 10).join(', ')}
    
    Requirements:
    - 3-4 sentences, professional tone
    - Include quantifiable achievements if available
    - Use industry keywords for ATS optimization
    - Highlight most relevant skills and experience
    
    Return only the summary text, no markdown, no quotes.`;

    try {
      const response = await fetch('/api/generate/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) throw new Error('Failed to connect to AI stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        streamedText += chunk;
        setGeneratedSuggestions([streamedText]);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('AI generation cancelled by user');
      } else {
        console.error('Error generating summary:', error);
        setError('Unable to generate AI summary. Please try again later.');
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleUseSuggestion = (suggestion) => {
    setSummary(suggestion);
    updateSummary(suggestion);
    setGeneratedSuggestions([]);
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  const characterCount = summary.length;
  const wordCount = summary.trim() ? summary.trim().split(/\s+/).length : 0;
  const isOptimalLength = characterCount >= 200 && characterCount <= 600;

  return (
    <div className="space-y-6">
      {/* Main Summary Input */}
      <div className="space-y-2">
        <Label htmlFor="summary" className="flex items-center justify-between">
          <span>Professional Summary</span>
          <span className="text-sm text-gray-500">
            {wordCount} words, {characterCount} characters
          </span>
        </Label>
        <div className="relative">
          <Textarea
            id="summary"
            placeholder="Write a compelling professional summary that highlights your key achievements, skills, and career objectives. This should be 3-4 sentences that grab the recruiter's attention..."
            value={summary}
            onChange={handleInputChange}
            rows={6}
            className="resize-none"
            disabled={isLoading || isSaving}
          />
          <div className="absolute bottom-3 right-3 flex gap-2">
            <Button
              type="button"
              size="sm"
              onClick={handleGenerateAI}
              disabled={isLoading || isSaving}
              className={`transition-all ${isGenerating ? 'bg-red-500 hover:bg-red-600' : 'bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600'}`}
            >
              {isGenerating ? (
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
          <div className="mt-2">
            <BulletPointHelper bullet={summary} onImprove={(improved) => setSummary(improved)} />
          </div>
        </div>
        
        {/* Character Count Indicator */}
        <div className="flex items-center justify-between text-sm">
          <div className={`flex items-center gap-2 ${isOptimalLength ? 'text-green-600' : 'text-orange-600'}`}>
            {isOptimalLength ? (
              <Check className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span>
              {isOptimalLength 
                ? 'Optimal length for ATS systems' 
                : 'Recommended: 200-600 characters for best ATS results'
              }
            </span>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="h-4 w-4" />
            {error}
          </p>
        )}
      </div>

      {/* AI Suggestions with Streaming typing effect */}
      {generatedSuggestions.length > 0 && (
        <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200 overflow-hidden relative">
          {isGenerating && (
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-400 via-blue-500 to-purple-400 bg-[length:200%_100%] animate-[shimmer_2s_infinite]" />
          )}
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className={`h-5 w-5 text-purple-600 ${isGenerating ? 'animate-pulse' : ''}`} />
              {isGenerating ? 'AI is drafting...' : 'AI Generated Summary'}
            </CardTitle>
            <CardDescription>
              {isGenerating ? 'Watch as your summary is being written.' : 'Review and customize this AI-generated summary to match your style.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {generatedSuggestions.map((suggestion, index) => (
              <div key={index} className="space-y-3">
                <div className="p-4 bg-white rounded-lg border border-purple-200 min-h-[100px] relative">
                  <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                    {suggestion}
                    {isGenerating && <span className="inline-block w-2 h-4 ml-1 bg-blue-500 animate-pulse" />}
                  </p>
                </div>
                {!isGenerating && (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleUseSuggestion(suggestion)}
                      size="sm"
                      className="flex-1 bg-gray-900 text-white hover:bg-gray-800"
                      disabled={isLoading || isSaving}
                    >
                      Use This Summary
                    </Button>
                    <Button
                      onClick={() => handleCopy(suggestion)}
                      size="sm"
                      variant="outline"
                      className="flex items-center gap-2"
                      disabled={isLoading || isSaving}
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                    <Button
                      onClick={handleGenerateAI}
                      size="sm"
                      variant="outline"
                      className="flex items-center gap-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                      disabled={isLoading || isSaving}
                    >
                      <RefreshCw className="h-4 w-4" />
                      Regenerate
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Writing Tips */}
      <Card className="bg-green-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            ✍️ Writing Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-green-700">
            • <strong>Start strong:</strong> Begin with your most impressive achievement or years of experience
          </p>
          <p className="text-sm text-green-700">
            • <strong>Use keywords:</strong> Include industry-specific terms that match job descriptions
          </p>
          <p className="text-sm text-green-700">
            • <strong>Be specific:</strong> Mention concrete skills, technologies, or accomplishments
          </p>
          <p className="text-sm text-green-700">
            • <strong>Show impact:</strong> Focus on results and achievements rather than just responsibilities
          </p>
          <p className="text-sm text-green-700">
            • <strong>Keep it concise:</strong> Aim for 3-4 sentences that pack a punch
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
