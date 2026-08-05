'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Sparkles, Brain, Zap, Target, FileText } from 'lucide-react';

const AILoader = ({ 
  type = 'general', 
  progress = 0, 
  message = '', 
  showProgress = true 
}) => {
  const [currentMessage, setCurrentMessage] = useState(message);
  const [dots, setDots] = useState('');

  const messageSequences = {
    summary: [
      'Analyzing your career trajectory...',
      'Synthesizing key achievements...',
      'Crafting an impactful narrative...',
      'Optimizing keywords for ATS...',
      'Polishing professional tone...',
    ],
    bullets: [
      'Reviewing past responsibilities...',
      'Quantifying your impact...',
      'Injecting powerful action verbs...',
      'Structuring for readability...',
      'Finalizing bullet points...',
    ],
    skills: [
      'Scanning experience map...',
      'Extracting core competencies...',
      'Categorizing technical skills...',
      'Matching industry taxonomies...',
      'Building skills matrix...',
    ],
    analysis: [
      'Deconstructing resume format...',
      'Running ATS simulation...',
      'Evaluating keyword density...',
      'Calculating industry match...',
      'Preparing actionable insights...',
    ],
    tailoring: [
      'Parsing job description...',
      'Identifying critical requirements...',
      'Aligning your experience...',
      'Injecting missing keywords...',
      'Optimizing layout for the role...',
    ],
    extract: [
      'Initializing document parser...',
      'Extracting raw text data...',
      'Understanding document structure...',
      'Mapping fields to schema...',
      'Validating extracted data...',
    ],
    general: [
      'Initializing AI engine...',
      'Processing context...',
      'Generating intelligent response...',
      'Refining output quality...',
      'Finalizing results...',
    ],
  };

  useEffect(() => {
    if (message) {
      setCurrentMessage(message);
    } else {
      const messages = messageSequences[type] || messageSequences.general;
      let index = 0;
      const interval = setInterval(() => {
        setCurrentMessage(messages[index % messages.length]);
        index++;
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [message, type]);

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
    }, 400);
    return () => clearInterval(dotsInterval);
  }, []);

  const getIcon = () => {
    switch (type) {
      case 'summary':
      case 'bullets':
      case 'skills':
        return Sparkles;
      case 'analysis':
      case 'tailoring':
        return Target;
      case 'extract':
        return FileText;
      default:
        return Brain;
    }
  };

  const Icon = getIcon();

  return (
    <div className="flex flex-col items-center justify-center p-12 w-full max-w-md mx-auto">
      {/* Premium Animated Icon Container */}
      <div className="relative mb-10">
        <div className="absolute inset-0 bg-blue-500 rounded-full blur-[32px] opacity-20 animate-pulse" style={{ animationDuration: '3s' }} />
        <div className="absolute inset-0 bg-indigo-500 rounded-full blur-[32px] opacity-20 animate-pulse delay-1000" style={{ animationDuration: '4s' }} />
        
        <div className="relative w-20 h-20 bg-white border border-gray-100 shadow-2xl rounded-2xl flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50/50" />
          <Icon className="w-8 h-8 text-blue-600 relative z-10 animate-bounce" style={{ animationDuration: '2s' }} />
          
          {/* Scanning Line Effect */}
          <div className="absolute inset-0 z-20 pointer-events-none">
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-50 animate-[scan_2s_ease-in-out_infinite]" />
          </div>
        </div>
      </div>

      {/* Typography */}
      <div className="text-center space-y-3 mb-8 h-16">
        <h3 className="text-xl font-bold text-gray-900 tracking-tight flex items-center justify-center min-w-[280px]">
          {currentMessage}
          <span className="inline-block w-6 text-left opacity-60">{dots}</span>
        </h3>
        <p className="text-sm font-medium text-gray-500 uppercase tracking-widest flex items-center justify-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
          AI Architect Processing
        </p>
      </div>

      {/* Progress Bar */}
      {showProgress && (
        <div className="w-full space-y-3">
          <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-wider">
            <span>Progress</span>
            <span className="text-blue-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-100/80 backdrop-blur-sm rounded-full h-2.5 overflow-hidden shadow-inner border border-gray-200/50">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-500 ease-out relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" />
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(80px); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default AILoader;
