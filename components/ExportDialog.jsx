'use client';

import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { 
  FileText, 
  Download, 
  Printer, 
  FileJson, 
  CheckCircle, 
  XCircle, 
  Loader2,
  ArrowRight,
  Settings,
  Sparkles
} from 'lucide-react';
import { exportToPDFFromNodeServer } from '@/services/pdfExporter';
import { handlePrintNode } from '@/services/printExporter';

const ExportDialog = ({ 
  open, 
  onOpenChange, 
  resumeData, 
  templateId, 
  customization, 
  fileName = 'resume' 
}) => {
  const [exportType, setExportType] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState('idle'); // idle, processing, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [marginSize, setMarginSize] = useState('medium');

  const exportSteps = {
    pdf: [
      { message: 'Initializing high-fidelity renderer...', duration: 500 },
      { message: 'Applying selected template & styles...', duration: 800 },
      { message: 'Generating pixel-perfect document...', duration: 1500 },
      { message: 'Finalizing PDF export...', duration: 500 },
    ],
    print: [
      { message: 'Preparing high-resolution view...', duration: 500 },
      { message: 'Opening system print dialog...', duration: 300 },
    ],
  };

  const getMarginValue = (size) => {
    switch(size) {
      case 'small': return 3;
      case 'large': return 15;
      case 'medium':
      default: return 10;
    }
  };

  const simulateProgress = async (type) => {
    const steps = exportSteps[type] || exportSteps.pdf;
    let currentStep = 0;

    for (const step of steps) {
      setExportStatus('processing');
      setExportProgress(Math.round(((currentStep + 1) / steps.length) * 100));
      await new Promise(resolve => setTimeout(resolve, step.duration));
      currentStep++;
    }
  };

  const handleExport = async (type) => {
    setExportType(type);
    setIsExporting(true);
    setExportStatus('processing');
    setExportProgress(0);
    setErrorMessage('');

    try {
      const previewNode = document.getElementById('resume-preview');
      if (!previewNode && type !== 'pdf') throw new Error('Resume preview not found');

      // Simulate progress for better UX
      await simulateProgress(type);

      const marginMm = getMarginValue(marginSize);
      const options = {
        marginMm,
        resumeData,
        templateId,
        customization,
      };

      switch (type) {
        case 'pdf':
          await exportToPDFFromNodeServer(null, fileName, options);
          break;
        case 'print':
          await handlePrintNode(previewNode);
          break;
        default:
          throw new Error('Invalid export type');
      }

      setExportStatus('success');
      setExportProgress(100);
      
      // Auto-close after success
      setTimeout(() => {
        onOpenChange(false);
        resetState();
      }, 2500);
    } catch (error) {
      setExportStatus('error');
      setErrorMessage(error.message || 'Export failed. Please try again.');
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const resetState = () => {
    setExportType(null);
    setIsExporting(false);
    setExportProgress(0);
    setExportStatus('idle');
    setErrorMessage('');
  };

  const exportOptions = [
    {
      id: 'pdf',
      name: 'PDF Document',
      description: 'Pixel-perfect, ATS-optimized rendering',
      icon: FileText,
      color: 'from-rose-500 to-orange-500',
      bgColor: 'bg-rose-50',
      textColor: 'text-rose-600',
      tag: 'Recommended'
    },
    {
      id: 'print',
      name: 'Print Directly',
      description: 'Send to printer or save locally',
      icon: Printer,
      color: 'from-gray-600 to-gray-800',
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-700',
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(open) => {
      if (!open) resetState();
      onOpenChange(open);
    }}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-white/95 backdrop-blur-2xl border border-gray-100 shadow-2xl rounded-3xl">
        <div className="bg-gradient-to-br from-gray-50 to-white px-8 py-6 border-b border-gray-100">
          <DialogTitle className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Download className="w-5 h-5 text-white" />
            </div>
            Export Your Resume
          </DialogTitle>
          <DialogDescription className="text-base text-gray-500 mt-2">
            Select your preferred format to download your highly-optimized resume.
          </DialogDescription>
        </div>

        <div className="px-8 py-6">
          {/* Margin Settings */}
          {!isExporting && exportStatus === 'idle' && (
            <div className="mb-6 bg-gray-50 rounded-2xl p-4 border border-gray-100">
              <div className="flex items-center gap-2 mb-3">
                <Settings className="w-4 h-4 text-gray-400" />
                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Document Margins</h4>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'small', label: 'Narrow (3mm)', desc: 'Maximizes content space' },
                  { value: 'medium', label: 'Standard (10mm)', desc: 'Balanced whitespace' },
                  { value: 'large', label: 'Wide (15mm)', desc: 'Elegant presentation' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setMarginSize(option.value)}
                    className={`p-3 rounded-xl border transition-all text-left group ${
                      marginSize === option.value
                        ? 'border-blue-500 bg-blue-50/50 shadow-sm'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-100/50'
                    }`}
                  >
                    <div className={`font-semibold text-sm mb-1 ${marginSize === option.value ? 'text-blue-900' : 'text-gray-700'}`}>{option.label}</div>
                    <div className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{option.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Export Options */}
          {!isExporting && exportStatus === 'idle' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {exportOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <div
                    key={option.id}
                    className={`group relative p-5 rounded-2xl cursor-pointer transition-all duration-300 border-2 ${
                      exportType === option.id
                        ? 'border-blue-500 bg-blue-50/30 shadow-lg shadow-blue-500/10'
                        : 'border-gray-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 bg-white'
                    }`}
                    onClick={() => handleExport(option.id)}
                  >
                    {option.tag && (
                      <div className="absolute -top-3 -right-2">
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> {option.tag}
                        </span>
                      </div>
                    )}
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-inner ${option.bgColor}`}>
                        <Icon className={`w-6 h-6 ${option.textColor}`} />
                      </div>
                      <div className="flex-1 pt-1">
                        <h3 className="font-bold text-gray-900 mb-1">{option.name}</h3>
                        <p className="text-xs font-medium text-gray-500">{option.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Progress State */}
          {isExporting && exportStatus === 'processing' && (
            <div className="py-8 space-y-6">
              <div className="relative w-24 h-24 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-gray-100 rounded-full" />
                <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    className="text-blue-500 transition-all duration-500 ease-out"
                    strokeWidth="4"
                    stroke="currentColor"
                    fill="transparent"
                    r="48"
                    cx="50"
                    cy="50"
                    strokeDasharray="301.59"
                    strokeDashoffset={301.59 - (exportProgress / 100) * 301.59}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-black text-blue-600">{exportProgress}%</span>
                </div>
              </div>
              
              <div className="text-center space-y-2">
                <h4 className="text-xl font-bold text-gray-900">
                  Rendering {exportType?.toUpperCase()}...
                </h4>
                <p className="text-sm font-medium text-gray-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                  {exportSteps[exportType]?.[Math.floor((exportProgress / 100) * exportSteps[exportType].length)]?.message || 'Processing...'}
                </p>
              </div>
            </div>
          )}

          {/* Success State */}
          {exportStatus === 'success' && (
            <div className="text-center py-10">
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner relative">
                <div className="absolute inset-0 border-4 border-emerald-500 rounded-full animate-ping opacity-20" />
                <CheckCircle className="w-12 h-12 text-emerald-600" />
              </div>
              <h4 className="text-2xl font-black text-gray-900 mb-2">Export Complete!</h4>
              <p className="text-gray-500 font-medium">
                Your {exportType?.toUpperCase()} document has been downloaded.
              </p>
            </div>
          )}

          {/* Error State */}
          {exportStatus === 'error' && (
            <div className="text-center py-10">
              <div className="w-24 h-24 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <XCircle className="w-12 h-12 text-rose-600" />
              </div>
              <h4 className="text-2xl font-black text-gray-900 mb-2">Export Failed</h4>
              <p className="text-gray-500 font-medium mb-8 max-w-md mx-auto">{errorMessage}</p>
              <Button onClick={resetState} size="lg" className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-8">
                Try Again
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExportDialog;

