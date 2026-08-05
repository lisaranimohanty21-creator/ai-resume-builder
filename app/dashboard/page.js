'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  FileText, 
  Plus, 
  Edit3, 
  Eye, 
  Trash2, 
  Calendar,
  User,
  Search
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useResumeStore } from '@/lib/store.js';
import { useNotificationStore } from '@/lib/notifications.js';

export default function DashboardPage() {
  const router = useRouter();
  const { savedResumes, deleteResume, createNewResume, loadResume } = useResumeStore();
  const { addNotification } = useNotificationStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredResumes, setFilteredResumes] = useState([]);

  useEffect(() => {
    // Filter resumes based on search term
    const filtered = savedResumes.filter(resume =>
      (resume.personalInfo?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (resume.summary || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredResumes(filtered);
  }, [savedResumes, searchTerm]);
  const handleCreateNew = () => {
    createNewResume();
    addNotification({
      type: 'info',
      message: 'Starting new resume...'
    });
    router.push('/resume/create');
  };

  const handleEdit = (resumeId) => {
    loadResume(resumeId);
    router.push(`/resume/${resumeId}/edit`);
  };

  const handlePreview = (resumeId) => {
    loadResume(resumeId);
    router.push(`/resume/${resumeId}/preview`);
  };
  const handleDelete = (resumeId) => {
    if (window.confirm('Are you sure you want to delete this resume? This action cannot be undone.')) {
      deleteResume(resumeId);
      addNotification({
        type: 'success',
        message: 'Resume deleted successfully!'
      });
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-2xl font-bold text-gray-900">ATS Resume Builder</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <User className="h-5 w-5 text-gray-400" />
              <span>Autosaved locally</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back!</h1>
          <p className="text-gray-600 mt-2">
            Manage your resumes and create new ones to land your dream job.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Resumes</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{savedResumes.length}</div>
              <p className="text-xs text-muted-foreground">
                Resumes created
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {savedResumes.length > 0 ? 'Active' : 'None'}
              </div>
              <p className="text-xs text-muted-foreground">
                Last updated today
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Templates Used</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-xs text-muted-foreground">
                Professional templates
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
          <div className="flex items-center space-x-4 w-full sm:w-auto">
            <Button 
              onClick={handleCreateNew}
              className="flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Resume</span>
            </Button>
          </div>
          
          <div className="flex items-center space-x-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search resumes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Resumes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResumes.length === 0 && savedResumes.length === 0 ? (
            // Empty state
            <div className="col-span-full">
              <Card className="text-center py-12">
                <CardContent>
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <CardTitle className="text-lg mb-2">No resumes yet</CardTitle>
                  <CardDescription className="mb-6">
                    Create your first professional resume to get started
                  </CardDescription>
                  <Button onClick={handleCreateNew}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Resume
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : filteredResumes.length === 0 ? (
            // No search results
            <div className="col-span-full">
              <Card className="text-center py-12">
                <CardContent>
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <CardTitle className="text-lg mb-2">No resumes found</CardTitle>
                  <CardDescription>
                    Try adjusting your search terms
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          ) : (
            // Resume cards
            filteredResumes.map((resume) => (
              <Card key={resume.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg line-clamp-1">
                    {resume.personalInfo.name || 'Untitled Resume'}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {resume.summary || 'No summary available'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>Updated: {formatDate(resume.id)}</span>
                    <span>{resume.experience.length} experiences</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(resume.id)}
                      className="flex items-center space-x-1"
                    >
                      <Edit3 className="h-4 w-4" />
                      <span>Edit</span>
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePreview(resume.id)}
                      className="flex items-center space-x-1"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Preview</span>
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(resume.id)}
                      className="flex items-center space-x-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
