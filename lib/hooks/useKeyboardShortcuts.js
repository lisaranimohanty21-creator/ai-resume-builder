import { useEffect, useCallback } from 'react';

/**
 * Keyboard shortcuts hook
 * @param {object} shortcuts - Map of key combinations to callback functions
 * @example
 * useKeyboardShortcuts({
 *   'ctrl+s': handleSave,
 *   'ctrl+z': handleUndo,
 *   'ctrl+shift+z': handleRedo,
 * })
 */
export function useKeyboardShortcuts(shortcuts = {}) {
  const handleKeyDown = useCallback(
    (event) => {
      const { key, ctrlKey, metaKey, shiftKey, altKey } = event;
      
      // Build key combination string
      const parts = [];
      if (ctrlKey || metaKey) parts.push('ctrl');
      if (shiftKey) parts.push('shift');
      if (altKey) parts.push('alt');
      parts.push(key.toLowerCase());
      
      const combination = parts.join('+');
      
      // Check if this combination has a handler
      if (shortcuts[combination]) {
        event.preventDefault();
        shortcuts[combination](event);
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}

/**
 * Common keyboard shortcuts for resume editor
 * @param {object} handlers - Handler functions for common actions
 */
export function useResumeEditorShortcuts({ onSave, onUndo, onRedo, onExport }) {
  useKeyboardShortcuts({
    'ctrl+s': onSave,
    'ctrl+z': onUndo,
    'ctrl+shift+z': onRedo,
    'ctrl+e': onExport,
  });
}
