'use client';

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Sparkles, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight, 
  FileText,
  Target,
  Brain,
  Loader2
} from 'lucide-react';
import { useNotificationStore } from '@/lib/notifications';

const JDAnalysisPanel = ({ resumeData, onResumeUpdate }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTailoring, setIsTailoring] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [tailoredResume, setTailoredResume] = useState(null);
  const [showTailoredPreview, setShowTailoredPreview] = useState(false);
  const { addNotification } = useNotificationStore();

  const handleAnalyze = useCallback(async () => {
    if (!jobDescription.trim()) {
      addNotification({ type: 'error', message: 'Please paste a job description first' });
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/jd-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData, jobDescription, action: 'analyze' }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setAnalysisResult(data.result);
      addNotification({ type: 'success', message: 'JD Analysis complete!' });
    } catch (error) {
      console.error('JD Analysis error:', error);
      addNotification({ type: 'error', message: error.message || 'Failed to analyze resume against JD' });
    } finally {
      setIsAnalyzing(false);
    }
  }, [resumeData, jobDescription, addNotification]);

  const handleTailor = useCallback(async () => {
    if (!jobDescription.trim()) {
      addNotification({ type: 'error', message: 'Please paste a job description first' });
      return;
    }

    setIsTailoring(true);
    try {
      const response = await fetch('/api/jd-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData, jobDescription, action: 'tailor' }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Tailoring failed');
      }

      setTailoredResume(data.result);
      setShowTailoredPreview(true);
      addNotification({ type: 'success', message: 'Resume tailored successfully! Review the changes below.' });
    } catch (error) {
      console.error('Tailoring error:', error);
      addNotification({ type: 'error', message: error.message || 'Failed to tailor resume' });
    } finally {
      setIsTailoring(false);
    }
  }, [resumeData, jobDescription, addNotification]);

  const handleApplyTailored = useCallback(() => {
    if (tailoredResume && onResumeUpdate) {
      onResumeUpdate(tailoredResume);
      setShowTailoredPreview(false);
      setTailoredResume(null);
      addNotification({ type: 'success', message: 'Tailored resume applied!' });
    }
  }, [tailoredResume, onResumeUpdate, addNotification]);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader className="bg-blue-50 border-blue-200">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-blue-600" />
          <CardTitle className="text-lg">JD Tailoring & Analysis</CardTitle>
        </div>
        <CardDescription>
          Paste a job description to analyze match rate and auto-tailor your resume
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Job Description Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Job Description
          </label>
          <Textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            className="min-h-[120px] resize-y"
            rows={6}
          />
          <p className="text-xs text-gray-500 mt-1">
            {jobDescription.length} characters
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !jobDescription.trim()}
            className="flex-1 min-w-[140px]"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Analyze Match
              </>
            )}
          </Button>
          <Button
            onClick={handleTailor}
            disabled={isTailoring || !jobDescription.trim()}
            variant="default"
            className="flex-1 min-w-[140px] bg-purple-600 hover:bg-purple-700"
          >
            {isTailoring ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Tailoring...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Auto-Tailor
              </>
            )}
          </Button>
        </div>

        {/* Analysis Results */}
        {analysisResult && (
          <div className="space-y-4 border-t border-blue-200 pt-4">
            <h4 className="font-semibold text-gray-900 flex items-center gap-2">
              <Target className="w-4 h-4 text-blue-600" />
              Analysis Results
            </h4>
            
            {/* Match Score */}
            <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-200">
              <div className={`text-3xl font-bold ${getScoreColor(analysisResult.score)} px-4 py-2 rounded-lg`}>
                {analysisResult.score}%
              </div>
              <div>
                <p className="text-sm text-gray-600">Match Score</p>
                <p className="text-xs text-gray-500">ATS Compatibility</p>
              </div>
            </div>

            {/* Strengths */}
            {analysisResult.strengths?.length > 0 && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h5 className="font-medium text-green-800 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Strengths ({analysisResult.strengths.length})
                </h5>
                <ul className="text-sm text-green-700 space-y-1">
                  {analysisResult.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Weaknesses */}
            {analysisResult.weaknesses?.length > 0 && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h5 className="font-medium text-red-800 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Areas to Improve ({analysisResult.weaknesses.length})
                </h5>
                <ul className="text-sm text-red-700 space-y-1">
                  {analysisResult.weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Missing Keywords */}
            {analysisResult.missingKeywords?.length > 0 && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h5 className="font-medium text-yellow-800 mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Missing Keywords ({analysisResult.missingKeywords.length})
                </h5>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.missingKeywords.slice(0, 15).map((kw, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {kw}
                    </Badge>
                  ))}
                  {analysisResult.missingKeywords.length > 15 && (
                    <Badge variant="secondary" className="text-xs">
                      +{analysisResult.missingKeywords.length - 15} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {analysisResult.suggestions?.length > 0 && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h5 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                  <ArrowRight className="w-4 h-4" />
                  Suggestions
                </h5>
                <ul className="text-sm text-blue-700 space-y-1">
                  {analysisResult.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Tailored Resume Preview */}
        {showTailoredPreview && tailoredResume && (
          <div className="space-y-4 border-t border-purple-200 pt-4 bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-purple-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Tailored Resume Preview
              </h4>
              <Badge variant="secondary" className="text-xs">
                AI Generated
              </Badge>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {/* Summary */}
              {tailoredResume.summary && (
                <div className="p-3 bg-white rounded border border-purple-200">
                  <h5 className="font-medium text-purple-800 mb-1">Professional Summary</h5>
                  <p className="text-sm text-gray-700">{tailoredResume.summary}</p>
                </div>
              )}

              {/* Skills */}
              {tailoredResume.skills?.length > 0 && (
                <div className="p-3 bg-white rounded border border-purple-200">
                  <h5 className="font-medium text-purple-800 mb-2">Skills</h5>
                  <div className="flex flex-wrap gap-1">
                    {tailoredResume.skills.map((skill, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Experience */}
              {tailoredResume.experience?.length > 0 && (
                <div className="p-3 bg-white rounded border border-purple-200">
                  <h5 className="font-medium text-purple-800 mb-2">Experience (Tailored)</h5>
                  <div className="space-y-2">
                    {tailoredResume.experience.map((exp, i) => (
                      <div key={i} className="text-sm">
                        <p className="font-medium text-gray-900">{exp.role} at {exp.company}</p>
                        <p className="text-xs text-gray-500">{exp.start} - {exp.end}</p>
                        {exp.bullets?.map((bullet, bi) => (
                          <p key={bi} className="text-xs text-gray-600 ml-3">• {bullet}</p>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              {tailoredResume.projects?.length > 0 && (
                <div className="p-3 bg-white rounded border border-purple-200">
                  <h5 className="font-medium text-purple-800 mb-2">Projects (Tailored)</h5>
                  <div className="space-y-2">
                    {tailoredResume.projects.map((proj, i) => (
                      <div key={i} className="text-sm">
                        <p className="font-medium text-gray-900">{proj.name}</p>
                        <p className="text-xs text-gray-600">{proj.description}</p>
                        {proj.technologies && (
                          <p className="text-xs text-gray-500">Tech: {proj.technologies}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t border-purple-200">
              <Button 
                onClick={handleApplyTailored}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Apply Tailored Resume
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowTailoredPreview(false)}
                className="flex-1"
              >
                Discard Changes
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default JDAnalysisPanel;