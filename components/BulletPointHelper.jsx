import { useState } from 'react';
import { improveBulletPoint } from '../lib/enhanced-ai';

export default function BulletPointHelper({ bullet, onImprove }) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const handleAnalyze = () => {
    if (!bullet || bullet.trim().length === 0) return;
    
    const analysis = improveBulletPoint(bullet);
    setSuggestions(analysis);
    setShowSuggestions(true);
  };

  if (!bullet || bullet.trim().length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={handleAnalyze}
        className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 mt-1"
        type="button"
      >
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
          <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
        </svg>
        Improve this bullet
      </button>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-900">💡 Suggestions for Improvement</h4>
            <button
              onClick={() => setShowSuggestions(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <div className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">
                    {suggestion.type === 'verb' && '🎯'}
                    {suggestion.type === 'metrics' && '📊'}
                    {suggestion.type === 'length' && '📏'}
                    {suggestion.type === 'impact' && '💥'}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{suggestion.message}</p>
                    {suggestion.examples && (
                      <div className="mt-2 space-y-1">
                        {suggestion.examples.map((example, i) => (
                          <div
                            key={i}
                            className="text-xs text-gray-700 bg-white rounded px-2 py-1 border border-gray-200"
                          >
                            {example}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              💡 Tip: Strong bullet points use action verbs, quantify results, and show impact.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
