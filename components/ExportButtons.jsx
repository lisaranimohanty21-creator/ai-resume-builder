import React, { useMemo, useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import ExportDialog from './ExportDialog';
import { Download } from 'lucide-react';

const ExportButtons = ({ resumeData, templateId, customization, fileName = 'resume' }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const exportFileName = useMemo(() => fileName || 'resume', [fileName]);

  return (
    <>
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Export Resume</h3>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900">File Name</div>
            <div className="text-gray-600">{exportFileName}</div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900">Format</div>
            <div className="text-gray-600">A4 Portrait</div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900">Compatibility</div>
            <div className="text-gray-600">All ATS systems</div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900">File Size</div>
            <div className="text-gray-600">Optimized for email</div>
          </div>
        </div>
      </Card>

      <ExportDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        resumeData={resumeData}
        templateId={templateId}
        customization={customization}
        fileName={exportFileName}
      />
    </>
  );
};

export default ExportButtons;
