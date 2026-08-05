import { useState, useEffect } from 'react';
import { calculateATSScore, suggestKeywords } from '../lib/enhanced-ai';
import { useResumeStore } from '../lib/store';

export default function ATSScorePanel() {
  const { currentResume } = useResumeStore();
  const [scoreData, setScoreData] = useState(null);
  const [keywordSuggestions, setKeywordSuggestions] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (currentResume) {
      const score = calculateATSScore(currentResume);
      const keywords = suggestKeywords(currentResume);
      setScoreData(score);
      setKeywordSuggestions(keywords);
    }
  }, [currentResume]);

  if (!scoreData) return null;

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-100';
    if (percentage >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getGradeBadgeColor = (grade) => {
    if (grade === 'A') return 'bg-green-500';
    if (grade === 'B') return 'bg-yellow-500';
    if (grade === 'C') return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
      {/* Header - Always Visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${getScoreBgColor(scoreData.percentage)}`}>
            <span className={`text-2xl font-bold ${getScoreColor(scoreData.percentage)}`}>
              {scoreData.percentage}
            </span>
          </div>
          <div className="text-left">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              ATS Compatibility Score
              <span className={`px-2 py-1 rounded text-white text-sm ${getGradeBadgeColor(scoreData.grade)}`}>
                {scoreData.grade}
              </span>
            </h3>
            <p className="text-sm text-gray-600">
              {scoreData.percentage >= 80
                ? '✅ Excellent! Your resume is ATS-friendly'
                : scoreData.percentage >= 60
                ? '⚠️ Good, but room for improvement'
                : '❌ Needs improvement to pass ATS systems'}
            </p>
          </div>
        </div>
        <svg
          className={`w-6 h-6 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-gray-200">
          {/* Score Breakdown */}
          <div className="p-4 bg-gray-50">
            <h4 className="font-semibold text-gray-900 mb-3">📊 Score Breakdown</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Contact Information</span>
                <span className="font-medium">20/20</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Professional Summary</span>
                <span className="font-medium">15/15</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Work Experience</span>
                <span className="font-medium">30/30</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Education</span>
                <span className="font-medium">10/10</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Skills</span>
                <span className="font-medium">15/15</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Industry Keywords</span>
                <span className="font-medium">10/10</span>
              </div>
            </div>
          </div>

          {/* Feedback */}
          {scoreData.feedback && scoreData.feedback.length > 0 && (
            <div className="p-4">
              <h4 className="font-semibold text-gray-900 mb-3">💡 Recommendations</h4>
              <div className="space-y-3">
                {scoreData.feedback.map((item, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border-l-4 ${
                      item.type === 'error'
                        ? 'border-red-500 bg-red-50'
                        : item.type === 'warning'
                        ? 'border-yellow-500 bg-yellow-50'
                        : 'border-blue-500 bg-blue-50'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-lg">
                        {item.type === 'error' ? '❌' : item.type === 'warning' ? '⚠️' : 'ℹ️'}
                      </span>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">{item.category}</p>
                        <p className="text-gray-700 text-sm mt-1">{item.message}</p>
                        {item.suggestions && (
                          <div className="mt-2">
                            <p className="text-xs font-medium text-gray-600 mb-1">Suggested keywords:</p>
                            <div className="flex flex-wrap gap-1">
                              {item.suggestions.map((keyword, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-1 bg-white rounded text-xs text-gray-700 border border-gray-300"
                                >
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Matched Keywords */}
          {scoreData.matchedKeywords && scoreData.matchedKeywords.length > 0 && (
            <div className="p-4 bg-green-50 border-t border-green-100">
              <h4 className="font-semibold text-gray-900 mb-2">✅ Matched Keywords</h4>
              <div className="flex flex-wrap gap-2">
                {scoreData.matchedKeywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Missing Keywords */}
          {keywordSuggestions && keywordSuggestions.priority && keywordSuggestions.priority.length > 0 && (
            <div className="p-4 bg-orange-50 border-t border-orange-100">
              <h4 className="font-semibold text-gray-900 mb-2">
                🎯 High-Priority Keywords for {keywordSuggestions.industry}
              </h4>
              <p className="text-sm text-gray-600 mb-3">
                Consider adding these keywords to improve your ATS score
              </p>
              <div className="flex flex-wrap gap-2">
                {keywordSuggestions.priority.map((keyword, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium cursor-pointer hover:bg-orange-200 transition-colors"
                    title="Click to copy"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
