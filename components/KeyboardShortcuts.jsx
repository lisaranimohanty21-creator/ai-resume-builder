'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useResumeStore } from '@/lib/store';
import { useNotificationStore } from '@/lib/notifications';

const KeyboardShortcuts = () => {
  const router = useRouter();
  const { saveResume, currentStep, setCurrentStep } = useResumeStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Only handle shortcuts when not typing in an input field
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return;
      }

      // Ctrl/Cmd + S: Save resume
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        saveResume();
        addNotification({
          type: 'success',
          message: 'Resume saved successfully! (Ctrl+S)',
          duration: 2000
        });
      }

      // Ctrl/Cmd + ?: Show help
      if ((event.ctrlKey || event.metaKey) && event.key === '?') {
        event.preventDefault();
        addNotification({
          type: 'info',
          message: 'Keyboard Shortcuts: Ctrl+S (Save), Arrow Keys (Navigate Steps), Esc (Cancel)',
          duration: 5000
        });
      }

      // Arrow keys for step navigation (only on wizard pages)
      if (window.location.pathname.includes('/resume/')) {
        if (event.key === 'ArrowRight' && event.altKey) {
          event.preventDefault();
          if (currentStep < 8) {
            setCurrentStep(currentStep + 1);
            addNotification({
              type: 'info',
              message: `Moved to step ${currentStep + 1}`,
              duration: 1500
            });
          }
        }

        if (event.key === 'ArrowLeft' && event.altKey) {
          event.preventDefault();
          if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
            addNotification({
              type: 'info',
              message: `Moved to step ${currentStep - 1}`,
              duration: 1500
            });
          }
        }
      }

      // Escape key: Cancel current action or go back
      if (event.key === 'Escape') {
        event.preventDefault();
        // This could be expanded to close modals, cancel editing, etc.
        addNotification({
          type: 'info',
          message: 'Action cancelled',
          duration: 1500
        });
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [saveResume, addNotification, currentStep, setCurrentStep]);

  return null; // This component doesn't render anything
};

export default KeyboardShortcuts;
