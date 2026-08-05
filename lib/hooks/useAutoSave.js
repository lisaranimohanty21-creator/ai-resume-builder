import { useEffect, useRef, useState } from 'react';
import { useResumeStore } from '../store';

/**
 * Auto-save hook that saves resume after specified delay of inactivity
 * @param {number} delay - Delay in milliseconds (default: 3000ms = 3s)
 * @returns {object} - Auto-save status and controls
 */
export function useAutoSave(delay = 3000) {
  const { currentResume, saveResume } = useResumeStore();
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const timeoutRef = useRef(null);
  const previousResumeRef = useRef(null);

  useEffect(() => {
    // Check if resume has changed
    if (!currentResume) return;

    const currentResumeString = JSON.stringify(currentResume);
    const previousResumeString = previousResumeRef.current;

    if (previousResumeString && currentResumeString !== previousResumeString) {
      setHasUnsavedChanges(true);

      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Set new timeout for auto-save
      timeoutRef.current = setTimeout(async () => {
        setIsSaving(true);
        try {
          saveResume();
          setLastSaved(new Date());
          setHasUnsavedChanges(false);
        } catch (error) {
          console.error('Auto-save failed:', error);
        } finally {
          setIsSaving(false);
        }
      }, delay);
    }

    previousResumeRef.current = currentResumeString;

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [currentResume, saveResume, delay]);

  // Manual save function
  const manualSave = async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setIsSaving(true);
    try {
      saveResume();
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      return true;
    } catch (error) {
      console.error('Manual save failed:', error);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isSaving,
    lastSaved,
    hasUnsavedChanges,
    manualSave,
  };
}
