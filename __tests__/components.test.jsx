import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import ResumePreview from '../components/ResumePreview';
import SectionOrderManager from '../components/SectionOrderManager';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

// Mock Zustand store
jest.mock('../lib/store', () => ({
  useResumeStore: () => ({
    currentResume: {
      id: 'test-resume',
      personalInfo: { name: 'John Doe', email: 'john@example.com' },
      summary: 'Test summary',
      experience: [],
      education: [],
      skills: [],
      sectionOrder: ['summary', 'experience', 'education'],
    },
    updateResume: jest.fn(),
  }),
}));

describe('ResumePreview Component', () => {
  const mockResume = {
    personalInfo: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
    },
    summary: 'Experienced software developer',
    experience: [
      {
        role: 'Senior Developer',
        company: 'Tech Corp',
        start: '2020',
        end: 'Present',
        bullets: ['Built applications', 'Led team'],
      },
    ],
    education: [
      {
        degree: 'BS Computer Science',
        school: 'University',
        start: '2016',
        end: '2020',
      },
    ],
    skills: ['JavaScript', 'React', 'Node.js'],
  };

  it('should render without crashing', () => {
    render(<ResumePreview resume={mockResume} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('should display personal information', () => {
    render(<ResumePreview resume={mockResume} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText(/john@example.com/i)).toBeInTheDocument();
  });

  it('should render with different templates', () => {
    const { rerender } = render(
      <ResumePreview resume={mockResume} templateId="template1" />
    );
    expect(screen.getByText('John Doe')).toBeInTheDocument();

    rerender(<ResumePreview resume={mockResume} templateId="minimal" />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('should handle missing resume data gracefully', () => {
    const incompleteResume = {
      personalInfo: { name: 'Test User' },
    };
    render(<ResumePreview resume={incompleteResume} />);
    expect(screen.getByText('Test User')).toBeInTheDocument();
  });
});

describe('SectionOrderManager Component', () => {
  it('should render reorder button', () => {
    render(<SectionOrderManager />);
    const button = screen.getByText(/Reorder Sections/i);
    expect(button).toBeInTheDocument();
  });

  it('should open modal when button clicked', () => {
    render(<SectionOrderManager />);
    const button = screen.getByText(/Reorder Sections/i);
    fireEvent.click(button);
    
    expect(screen.getByText(/Reorder Resume Sections/i)).toBeInTheDocument();
  });

  it('should display section items in modal', () => {
    render(<SectionOrderManager />);
    const button = screen.getByText(/Reorder Sections/i);
    fireEvent.click(button);

    expect(screen.getByText(/Professional Summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Work Experience/i)).toBeInTheDocument();
    expect(screen.getByText(/Education/i)).toBeInTheDocument();
  });

  it('should close modal on cancel', () => {
    render(<SectionOrderManager />);
    const openButton = screen.getByText(/Reorder Sections/i);
    fireEvent.click(openButton);

    // Get the actual cancel button (not the dnd accessibility text)
    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    fireEvent.click(cancelButton);

    expect(screen.queryByText(/Reorder Resume Sections/i)).not.toBeInTheDocument();
  });
});
