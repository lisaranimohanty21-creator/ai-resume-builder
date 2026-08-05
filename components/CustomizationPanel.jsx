import { useState } from 'react';
import { useResumeStore } from '../lib/store';

const PRESET_COLORS = [
  { name: 'Blue', primary: '#3B82F6', secondary: '#60A5FA', text: '#1E40AF' },
  { name: 'Green', primary: '#10B981', secondary: '#34D399', text: '#047857' },
  { name: 'Purple', primary: '#8B5CF6', secondary: '#A78BFA', text: '#6D28D9' },
  { name: 'Red', primary: '#EF4444', secondary: '#F87171', text: '#B91C1C' },
  { name: 'Orange', primary: '#F59E0B', secondary: '#FBBF24', text: '#D97706' },
  { name: 'Pink', primary: '#EC4899', secondary: '#F472B6', text: '#BE185D' },
  { name: 'Teal', primary: '#14B8A6', secondary: '#2DD4BF', text: '#0F766E' },
  { name: 'Indigo', primary: '#6366F1', secondary: '#818CF8', text: '#4338CA' },
];

const FONT_FAMILIES = [
  { name: 'Sans-serif', value: 'font-sans', preview: 'Arial, Helvetica' },
  { name: 'Serif', value: 'font-serif', preview: 'Georgia, Times' },
  { name: 'Mono', value: 'font-mono', preview: 'Courier, Monospace' },
];

const SPACING_OPTIONS = [
  { name: 'Compact', value: 'compact', description: 'Minimal spacing, fits more content' },
  { name: 'Normal', value: 'normal', description: 'Balanced spacing (recommended)' },
  { name: 'Spacious', value: 'spacious', description: 'Extra breathing room' },
];

const SECTION_VISIBILITY = [
  { id: 'summary', label: 'Professional Summary', icon: '📝' },
  { id: 'experience', label: 'Work Experience', icon: '💼' },
  { id: 'education', label: 'Education', icon: '🎓' },
  { id: 'skills', label: 'Skills', icon: '⚡' },
  { id: 'projects', label: 'Projects', icon: '🚀' },
  { id: 'certifications', label: 'Certifications', icon: '🏆' },
];

export default function CustomizationPanel({ isOpen, onClose }) {
  const { currentResume, updateCustomization } = useResumeStore();
  const [activeTab, setActiveTab] = useState('colors');

  if (!isOpen) return null;

  const customization = currentResume?.customization || {};
  const hiddenSections = customization.hiddenSections || [];

  const handleColorChange = (colorScheme) => {
    updateCustomization({
      primaryColor: colorScheme.primary,
      secondaryColor: colorScheme.secondary,
      textColor: colorScheme.text,
    });
  };

  const handleFontChange = (fontFamily) => {
    updateCustomization({ fontFamily });
  };

  const handleSpacingChange = (spacing) => {
    updateCustomization({ spacing });
  };

  const toggleSectionVisibility = (sectionId) => {
    const newHiddenSections = hiddenSections.includes(sectionId)
      ? hiddenSections.filter((id) => id !== sectionId)
      : [...hiddenSections, sectionId];
    
    updateCustomization({ hiddenSections: newHiddenSections });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">🎨 Customize Your Resume</h2>
            <p className="text-sm text-gray-600 mt-1">Personalize colors, fonts, and layout</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-white rounded-lg"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50 px-6">
          {[
            { id: 'colors', label: 'Colors', icon: '🎨' },
            { id: 'fonts', label: 'Fonts', icon: '✍️' },
            { id: 'spacing', label: 'Spacing', icon: '📏' },
            { id: 'sections', label: 'Sections', icon: '👁️' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-medium text-sm transition-all border-b-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 bg-white'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Colors Tab */}
          {activeTab === 'colors' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Color Schemes</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => handleColorChange(color)}
                      className={`p-4 rounded-lg border-2 transition-all hover:shadow-lg ${
                        customization.primaryColor === color.primary
                          ? 'border-blue-500 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex gap-2 mb-2">
                        <div
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: color.primary }}
                        />
                        <div
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: color.secondary }}
                        />
                      </div>
                      <p className="text-sm font-medium text-gray-700">{color.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Custom Colors</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Primary Color
                    </label>
                    <input
                      type="color"
                      value={customization.primaryColor || '#3B82F6'}
                      onChange={(e) =>
                        updateCustomization({ primaryColor: e.target.value })
                      }
                      className="w-full h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Secondary Color
                    </label>
                    <input
                      type="color"
                      value={customization.secondaryColor || '#60A5FA'}
                      onChange={(e) =>
                        updateCustomization({ secondaryColor: e.target.value })
                      }
                      className="w-full h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Text Color
                    </label>
                    <input
                      type="color"
                      value={customization.textColor || '#1E40AF'}
                      onChange={(e) =>
                        updateCustomization({ textColor: e.target.value })
                      }
                      className="w-full h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fonts Tab */}
          {activeTab === 'fonts' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Font Family</h3>
                <div className="grid grid-cols-1 gap-4">
                  {FONT_FAMILIES.map((font) => (
                    <button
                      key={font.value}
                      onClick={() => handleFontChange(font.value)}
                      className={`p-6 rounded-lg border-2 transition-all hover:shadow-lg text-left ${
                        customization.fontFamily === font.value
                          ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-lg font-semibold text-gray-900">{font.name}</p>
                          <p className={`text-sm text-gray-600 mt-1 ${font.value}`}>
                            {font.preview}
                          </p>
                        </div>
                        {customization.fontFamily === font.value && (
                          <svg
                            className="w-6 h-6 text-blue-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Spacing Tab */}
          {activeTab === 'spacing' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Layout Spacing</h3>
                <div className="grid grid-cols-1 gap-4">
                  {SPACING_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleSpacingChange(option.value)}
                      className={`p-6 rounded-lg border-2 transition-all hover:shadow-lg text-left ${
                        (customization.spacing || 'normal') === option.value
                          ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-lg font-semibold text-gray-900">{option.name}</p>
                          <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                        </div>
                        {(customization.spacing || 'normal') === option.value && (
                          <svg
                            className="w-6 h-6 text-blue-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sections Tab */}
          {activeTab === 'sections' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Section Visibility</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Toggle sections on/off. Hidden sections won't appear in your resume.
                </p>
                <div className="space-y-3">
                  {SECTION_VISIBILITY.map((section) => {
                    const isVisible = !hiddenSections.includes(section.id);
                    return (
                      <button
                        key={section.id}
                        onClick={() => toggleSectionVisibility(section.id)}
                        className={`w-full p-4 rounded-lg border-2 transition-all hover:shadow-md flex items-center justify-between ${
                          isVisible
                            ? 'border-green-300 bg-green-50'
                            : 'border-gray-300 bg-gray-50 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{section.icon}</span>
                          <span className="font-medium text-gray-900">{section.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-medium ${
                              isVisible ? 'text-green-700' : 'text-gray-500'
                            }`}
                          >
                            {isVisible ? 'Visible' : 'Hidden'}
                          </span>
                          <div
                            className={`w-12 h-6 rounded-full transition-all ${
                              isVisible ? 'bg-green-500' : 'bg-gray-300'
                            }`}
                          >
                            <div
                              className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                                isVisible ? 'translate-x-6' : 'translate-x-0.5'
                              } mt-0.5`}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <button
            onClick={() => {
              updateCustomization({
                primaryColor: '#3B82F6',
                secondaryColor: '#60A5FA',
                textColor: '#1E40AF',
                fontFamily: 'font-sans',
                spacing: 'normal',
                hiddenSections: [],
              });
            }}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Reset to Defaults
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
