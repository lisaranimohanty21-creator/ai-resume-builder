'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  FileText, Sparkles, Download, Zap, ArrowRight, CheckCircle, 
  Star, TrendingUp, Shield, Layout, Wand2, Target, Users
} from 'lucide-react';
import ResumeRenderer from '@/components/ResumeRenderer';

const dummyResumeData = {
  personalInfo: {
    name: 'Jane Doe',
    title: 'Senior Product Designer',
    email: 'jane.doe@example.com',
    phone: '(555) 123-4567',
    location: 'San Francisco, CA',
  },
  summary: 'Award-winning product designer with 8+ years of experience in creating user-centric digital products. Specializing in SaaS platforms and design systems.',
  experience: [
    {
      id: '1',
      role: 'Senior Product Designer',
      company: 'TechFlow Solutions',
      start: '2020',
      end: 'Present',
      bullets: [
        'Led the redesign of the core SaaS platform, increasing user engagement by 45%',
        'Established and maintained a comprehensive design system',
        'Mentored a team of 4 junior designers'
      ]
    },
    {
      id: '2',
      role: 'UX/UI Designer',
      company: 'CreativePulse Agency',
      start: '2017',
      end: '2020',
      bullets: [
        'Delivered end-to-end design solutions for 15+ high-profile enterprise clients',
        'Conducted user research and usability testing that informed key product decisions'
      ]
    }
  ],
  education: [
    {
      id: '1',
      degree: 'BFA in Interaction Design',
      school: 'California College of the Arts',
      year: '2013 - 2017'
    }
  ],
  skills: ['UI/UX Design', 'Figma', 'Prototyping', 'Design Systems', 'User Research', 'HTML/CSS', 'React'],
  sectionOrder: ['personalInfo', 'summary', 'experience', 'education', 'skills'],
  customization: {
    primaryColor: '#2563eb',
    fontFamily: 'Inter, sans-serif',
    layoutStyle: 'modern',
  }
};

const AnimatedResumePreview = () => {
  return (
    <div className="relative w-full max-w-md mx-auto perspective-1000">
      {/* Floating Elements */}
      <div className="absolute -left-12 top-20 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl animate-bounce" style={{ animationDuration: '3s' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <div className="text-sm font-bold text-gray-900">ATS Score</div>
            <div className="text-2xl font-black text-green-600">98%</div>
          </div>
        </div>
      </div>

      <div className="absolute -right-8 bottom-32 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl animate-bounce delay-1000" style={{ animationDuration: '4s' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <Wand2 className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-bold text-gray-900">AI Enhanced</div>
            <div className="text-xs text-gray-500">Perfect Phrasing</div>
          </div>
        </div>
      </div>

      {/* Main Resume Card */}
      <div className="bg-white rounded-xl shadow-2xl p-6 transform rotate-y-[-5deg] rotate-x-[5deg] hover:rotate-0 transition-transform duration-500 border border-gray-100">
        <div className="w-20 h-20 bg-gray-100 rounded-full mb-4 mx-auto overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-500" />
        </div>
        <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2" />
        <div className="h-3 bg-gray-100 rounded w-1/2 mx-auto mb-8" />
        
        <div className="space-y-4">
          <div>
            <div className="h-3 bg-blue-100 rounded w-1/4 mb-2" />
            <div className="h-2 bg-gray-100 rounded w-full mb-1" />
            <div className="h-2 bg-gray-100 rounded w-full mb-1" />
            <div className="h-2 bg-gray-100 rounded w-5/6" />
          </div>
          
          <div>
            <div className="h-3 bg-blue-100 rounded w-1/4 mb-2" />
            <div className="flex gap-2">
              <div className="h-8 w-8 bg-gray-100 rounded flex-shrink-0" />
              <div className="flex-1">
                <div className="h-2 bg-gray-200 rounded w-1/2 mb-1" />
                <div className="h-2 bg-gray-100 rounded w-full mb-1" />
                <div className="h-2 bg-gray-100 rounded w-4/5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="group p-8 rounded-3xl bg-white border border-gray-100 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 transform hover:-translate-y-1">
    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
      {React.cloneElement(icon, { className: 'w-7 h-7' })}
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
  </div>
);

export default function HomePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#fafcff] text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">AI Resume Architect</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
              Dashboard
            </Link>
            <Link href="/resume/create">
              <Button className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-6 py-2 shadow-lg shadow-gray-900/20 transition-transform hover:scale-105">
                Build Resume
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] opacity-30 pointer-events-none">
          <div className="absolute -left-40 top-20 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-[128px] animate-blob" />
          <div className="absolute -right-40 top-40 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-[128px] animate-blob animation-delay-2000" />
          <div className="absolute left-1/2 top-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-[128px] animate-blob animation-delay-4000" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            
            {/* Hero Content */}
            <div className={`max-w-2xl transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-medium mb-8">
                <Sparkles className="w-4 h-4" />
                <span>Next-Generation AI Resume Builder</span>
              </div>
              
              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-gray-900 mb-6 leading-[1.1]">
                Land your dream job with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">AI precision.</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-10 leading-relaxed pr-8">
                Our advanced AI analyzes job descriptions, perfectly tailors your experience, and generates premium designs that pass ATS systems every time.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link href="/resume/create">
                  <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8 h-14 text-lg font-medium shadow-xl shadow-blue-600/20 transition-transform hover:scale-105">
                    Start Building Free
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <div className="flex items-center gap-4 text-sm text-gray-500 px-4">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={`w-8 h-8 rounded-full border-2 border-white bg-gray-200 z-${5-i}`} />
                    ))}
                  </div>
                  <div>
                    <div className="flex text-yellow-400">
                      {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}
                    </div>
                    <span>Loved by 10,000+</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className={`lg:ml-auto w-full max-w-lg transition-all duration-1000 delay-300 ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
              <AnimatedResumePreview />
            </div>

          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section className="border-y border-gray-100 bg-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'ATS Success Rate', value: '98%' },
              { label: 'Time Saved', value: '4+ hrs' },
              { label: 'Interview Increase', value: '2.5x' },
              { label: 'Premium Templates', value: '10+' },
            ].map((metric, i) => (
              <div key={i} className="text-center">
                <div className="text-4xl font-black text-gray-900 mb-2">{metric.value}</div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-[#fafcff]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight">Everything you need to stand out</h2>
            <p className="text-xl text-gray-600">Built by recruiters and engineers to give you the ultimate unfair advantage in your job search.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Target />}
              title="Smart JD Targeting"
              description="Paste a job description and our AI automatically highlights missing keywords and tailors your experience."
            />
            <FeatureCard
              icon={<Layout />}
              title="Pixel-Perfect Export"
              description="What you see is exactly what you get. Perfect PDF rendering ensures your resume looks flawless on any device."
            />
            <FeatureCard
              icon={<Shield />}
              title="ATS-Optimized"
              description="Our templates are rigorously tested against top Applicant Tracking Systems like Workday, Greenhouse, and Lever."
            />
            <FeatureCard
              icon={<Wand2 />}
              title="AI Content Writer"
              description="Stuck on what to write? Our AI generates impactful bullet points based on your role and achievements."
            />
            <FeatureCard
              icon={<TrendingUp />}
              title="Real-time Scoring"
              description="Get instant feedback on your resume's impact, clarity, and ATS compatibility as you type."
            />
            <FeatureCard
              icon={<Users />}
              title="Recruiter Approved"
              description="Formats and layouts designed based on feedback from top tech recruiters and hiring managers."
            />
          </div>
        </div>
      </section>

      {/* Templates Carousel */}
      <section className="py-32 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6 tracking-tight">Premium Templates for Every Role</h2>
            <p className="text-xl text-gray-600">Choose from recruiter-approved designs that bypass ATS filters and stand out to hiring managers.</p>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-12 snap-x snap-mandatory hide-scrollbar">
            {['template1', 'modern', 'minimal', 'creative', 'tech'].map((templateId) => (
              <div key={templateId} className="min-w-[300px] md:min-w-[400px] snap-center">
                <div className="bg-gray-100 rounded-2xl aspect-[1/1.414] relative overflow-hidden group cursor-pointer border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300">
                  <div className="absolute inset-0 bg-white">
                    <div 
                      className="origin-top-left absolute top-0 left-0 w-[800px] h-[1130px] pointer-events-none scale-[0.375] md:scale-[0.5]"
                    >
                      <ResumeRenderer 
                        resume={dummyResumeData} 
                        templateId={templateId} 
                      />
                    </div>
                  </div>
                  {/* Gradient to blend edges */}
                  <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/10 to-transparent pointer-events-none" />
                  
                  <div className="absolute inset-0 bg-gray-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                    <Link href={`/resume/create?template=${templateId}`}>
                      <Button variant="secondary" className="rounded-full shadow-2xl font-bold transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                        Use This Template
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-[#fafcff]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl font-bold text-gray-900 mb-6 tracking-tight">Trusted by professionals worldwide</h2>
            <p className="text-xl text-gray-600">See how our AI Resume Architect has helped others land their dream jobs at top companies.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Sarah J.', role: 'Senior Product Manager', company: 'Google', quote: 'The AI suggestions completely transformed my bullet points. I got 3 interviews within a week of using the new resume.' },
              { name: 'Michael T.', role: 'Frontend Developer', company: 'Stripe', quote: 'Finally, a resume builder that actually outputs a pixel-perfect PDF that matches the preview. The tech templates are incredible.' },
              { name: 'Elena R.', role: 'Marketing Director', company: 'Spotify', quote: 'The ATS score feature is a game-changer. It highlighted exactly what keywords I was missing from the job description.' }
            ].map((t, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="flex gap-1 text-yellow-400 mb-6">
                  {[1, 2, 3, 4, 5].map(star => <Star key={star} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-gray-700 text-lg mb-8 leading-relaxed">"{t.quote}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center font-bold text-blue-700 shadow-inner">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{t.name}</div>
                    <div className="text-sm text-gray-500">{t.role} at <span className="font-semibold text-gray-700">{t.company}</span></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.8),transparent_50%)]" />
        </div>
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
          <h2 className="text-4xl lg:text-6xl font-bold text-white mb-8 tracking-tight">
            Ready to upgrade your career?
          </h2>
          <p className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto">
            Join thousands of professionals who landed roles at top companies using our AI resume architect.
          </p>
          <Link href="/resume/create">
            <Button size="lg" className="bg-white hover:bg-gray-50 text-blue-600 rounded-full px-12 h-16 text-xl font-bold shadow-2xl transition-transform hover:scale-105">
              Build Your Resume Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-400" />
            <span className="font-semibold text-gray-900">AI Resume Architect</span>
          </div>
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} AI Resume Architect. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
