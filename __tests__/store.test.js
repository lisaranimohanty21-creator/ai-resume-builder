import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from '@jest/globals';
import { useResumeStore } from '../lib/store';

describe('Resume Store', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Reset store state
    useResumeStore.setState({
      savedResumes: [],
      currentResume: null,
      currentStep: 0,
    });
  });

  it('should create a new resume', () => {
    const { result } = renderHook(() => useResumeStore());

    act(() => {
      result.current.createNewResume();
    });

    expect(result.current.currentResume).not.toBeNull();
    expect(result.current.currentResume.id).toBeDefined();
    expect(result.current.currentResume.personalInfo).toBeDefined();
  });

  it('should save a resume', () => {
    const { result } = renderHook(() => useResumeStore());

    act(() => {
      result.current.createNewResume();
    });

    const resumeId = result.current.currentResume.id;

    act(() => {
      result.current.saveResume();
    });

    expect(result.current.savedResumes.length).toBe(1);
    expect(result.current.savedResumes[0].id).toBe(resumeId);
  });

  it('should update a resume on save', () => {
    const { result } = renderHook(() => useResumeStore());

    act(() => {
      result.current.createNewResume();
    });

    const resumeId = result.current.currentResume.id;

    act(() => {
      result.current.saveResume();
    });

    act(() => {
      // Modify current resume
      result.current.updatePersonalInfo({ name: 'Updated Name' });
      result.current.saveResume();
    });

    const savedResume = result.current.savedResumes.find(r => r.id === resumeId);
    expect(savedResume.personalInfo.name).toBe('Updated Name');
  });

  it('should delete a resume', () => {
    const { result } = renderHook(() => useResumeStore());

    act(() => {
      result.current.createNewResume();
    });

    const resumeId = result.current.currentResume.id;

    act(() => {
      result.current.saveResume();
    });

    expect(result.current.savedResumes.length).toBe(1);

    act(() => {
      result.current.deleteResume(resumeId);
    });

    expect(result.current.savedResumes.length).toBe(0);
  });

  it('should load a resume', () => {
    const { result } = renderHook(() => useResumeStore());

    act(() => {
      result.current.createNewResume();
      result.current.updatePersonalInfo({ name: 'Test User' });
    });

    const resumeId = result.current.currentResume.id;

    act(() => {
      result.current.saveResume();
    });

    act(() => {
      result.current.loadResume(resumeId);
    });

    expect(result.current.currentResume).not.toBeNull();
    expect(result.current.currentResume.id).toBe(resumeId);
    expect(result.current.currentResume.personalInfo.name).toBe('Test User');
  });

  it('should update template', () => {
    const { result } = renderHook(() => useResumeStore());

    act(() => {
      result.current.createNewResume();
    });

    act(() => {
      result.current.setSelectedTemplate('modern');
    });

    expect(result.current.currentResume.template).toBe('modern');
    expect(result.current.selectedTemplate).toBe('modern');
  });
});
