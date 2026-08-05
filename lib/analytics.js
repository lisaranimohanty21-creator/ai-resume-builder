// Resume analytics and tracking system
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Analytics store
export const useAnalyticsStore = create(
  persist(
    (set, get) => ({
      // Resume metrics
      resumeMetrics: {},
      
      // User activity tracking
      activityLog: [],
      
      // Performance metrics
      performanceData: {
        totalResumes: 0,
        totalDownloads: 0,
        totalViews: 0,
        averageCompletionTime: 0,
        mostUsedTemplate: null,
        lastActive: null
      },
      
      // Track resume creation
      trackResumeCreation: (resumeId, template) => {
        const metrics = get().resumeMetrics;
        const activity = get().activityLog;
        const performance = get().performanceData;
        
        const timestamp = new Date().toISOString();
        
        // Update resume metrics
        metrics[resumeId] = {
          id: resumeId,
          createdAt: timestamp,
          updatedAt: timestamp,
          template,
          views: 0,
          downloads: 0,
          exports: {
            pdf: 0,
            word: 0
          },
          editSessions: [{
            startTime: timestamp,
            endTime: null,
            duration: 0,
            changesCount: 0
          }],
          completionStatus: {
            personalInfo: false,
            summary: false,
            experience: false,
            education: false,
            skills: false,
            projects: false,
            certifications: false,
            customSections: false
          }
        };
        
        // Add to activity log
        activity.unshift({
          id: `activity_${Date.now()}`,
          type: 'resume_created',
          resumeId,
          template,
          timestamp,
          metadata: { template }
        });
        
        // Update performance data
        const updatedPerformance = {
          ...performance,
          totalResumes: performance.totalResumes + 1,
          lastActive: timestamp
        };
        
        set({
          resumeMetrics: metrics,
          activityLog: activity.slice(0, 100), // Keep last 100 activities
          performanceData: updatedPerformance
        });
      },
      
      // Track resume updates
      trackResumeUpdate: (resumeId, section, changeType = 'edit') => {
        const metrics = get().resumeMetrics;
        const activity = get().activityLog;
        
        const timestamp = new Date().toISOString();
        
        if (metrics[resumeId]) {
          metrics[resumeId].updatedAt = timestamp;
          
          // Update current edit session
          const currentSession = metrics[resumeId].editSessions[metrics[resumeId].editSessions.length - 1];
          if (currentSession && !currentSession.endTime) {
            currentSession.changesCount += 1;
          }
          
          // Update completion status
          if (section) {
            metrics[resumeId].completionStatus[section] = true;
          }
        }
        
        // Add to activity log
        activity.unshift({
          id: `activity_${Date.now()}`,
          type: 'resume_updated',
          resumeId,
          timestamp,
          metadata: { section, changeType }
        });
        
        set({
          resumeMetrics: metrics,
          activityLog: activity.slice(0, 100),
          performanceData: { ...get().performanceData, lastActive: timestamp }
        });
      },
      
      // Track resume views
      trackResumeView: (resumeId) => {
        const metrics = get().resumeMetrics;
        const performance = get().performanceData;
        
        if (metrics[resumeId]) {
          metrics[resumeId].views += 1;
        }
        
        set({
          resumeMetrics: metrics,
          performanceData: {
            ...performance,
            totalViews: performance.totalViews + 1,
            lastActive: new Date().toISOString()
          }
        });
      },
      
      // Track downloads/exports
      trackResumeExport: (resumeId, format) => {
        const metrics = get().resumeMetrics;
        const performance = get().performanceData;
        const activity = get().activityLog;
        
        const timestamp = new Date().toISOString();
        
        if (metrics[resumeId]) {
          metrics[resumeId].downloads += 1;
          metrics[resumeId].exports[format] = (metrics[resumeId].exports[format] || 0) + 1;
        }
        
        // Add to activity log
        activity.unshift({
          id: `activity_${Date.now()}`,
          type: 'resume_exported',
          resumeId,
          timestamp,
          metadata: { format }
        });
        
        set({
          resumeMetrics: metrics,
          activityLog: activity.slice(0, 100),
          performanceData: {
            ...performance,
            totalDownloads: performance.totalDownloads + 1,
            lastActive: timestamp
          }
        });
      },
      
      // End edit session
      endEditSession: (resumeId) => {
        const metrics = get().resumeMetrics;
        
        if (metrics[resumeId]) {
          const currentSession = metrics[resumeId].editSessions[metrics[resumeId].editSessions.length - 1];
          if (currentSession && !currentSession.endTime) {
            const endTime = new Date().toISOString();
            currentSession.endTime = endTime;
            currentSession.duration = new Date(endTime) - new Date(currentSession.startTime);
          }
        }
        
        set({ resumeMetrics: metrics });
      },
      
      // Start new edit session
      startEditSession: (resumeId) => {
        const metrics = get().resumeMetrics;
        
        if (metrics[resumeId]) {
          const timestamp = new Date().toISOString();
          metrics[resumeId].editSessions.push({
            startTime: timestamp,
            endTime: null,
            duration: 0,
            changesCount: 0
          });
        }
        
        set({ resumeMetrics: metrics });
      },
      
      // Get resume analytics
      getResumeAnalytics: (resumeId) => {
        const metrics = get().resumeMetrics[resumeId];
        if (!metrics) return null;
        
        const totalEditTime = metrics.editSessions.reduce((total, session) => {
          return total + (session.duration || 0);
        }, 0);
        
        const completionPercentage = Object.values(metrics.completionStatus).filter(Boolean).length / Object.keys(metrics.completionStatus).length * 100;
        
        return {
          ...metrics,
          analytics: {
            totalEditTime,
            completionPercentage,
            averageSessionLength: totalEditTime / metrics.editSessions.length,
            lastEdited: metrics.updatedAt,
            engagement: {
              views: metrics.views,
              downloads: metrics.downloads,
              viewToDownloadRatio: metrics.views > 0 ? (metrics.downloads / metrics.views * 100) : 0
            }
          }
        };
      },
      
      // Get overall analytics
      getOverallAnalytics: () => {
        const metrics = get().resumeMetrics;
        const performance = get().performanceData;
        const activity = get().activityLog;
        
        const resumeIds = Object.keys(metrics);
        const totalEditTime = resumeIds.reduce((total, id) => {
          return total + metrics[id].editSessions.reduce((sessionTotal, session) => {
            return sessionTotal + (session.duration || 0);
          }, 0);
        }, 0);
        
        const templateUsage = resumeIds.reduce((usage, id) => {
          const template = metrics[id].template;
          usage[template] = (usage[template] || 0) + 1;
          return usage;
        }, {});
        
        const mostUsedTemplate = Object.entries(templateUsage).sort(([,a], [,b]) => b - a)[0]?.[0] || null;
        
        const averageCompletionTime = totalEditTime / Math.max(resumeIds.length, 1);
        
        return {
          ...performance,
          mostUsedTemplate,
          averageCompletionTime,
          templateUsage,
          recentActivity: activity.slice(0, 10),
          insights: {
            mostActiveDay: getMostActiveDay(activity),
            productivityScore: calculateProductivityScore(metrics, activity),
            improvementSuggestions: getImprovementSuggestions(metrics, performance)
          }
        };
      },
      
      // Clear analytics data
      clearAnalytics: () => {
        set({
          resumeMetrics: {},
          activityLog: [],
          performanceData: {
            totalResumes: 0,
            totalDownloads: 0,
            totalViews: 0,
            averageCompletionTime: 0,
            mostUsedTemplate: null,
            lastActive: null
          }
        });
      }
    }),
    {
      name: 'analytics-storage',
      version: 1
    }
  )
);

// Helper functions
const getMostActiveDay = (activities) => {
  const dayCount = {};
  activities.forEach(activity => {
    const day = new Date(activity.timestamp).toLocaleDateString('en-US', { weekday: 'long' });
    dayCount[day] = (dayCount[day] || 0) + 1;
  });
  
  return Object.entries(dayCount).sort(([,a], [,b]) => b - a)[0]?.[0] || 'No data';
};

const calculateProductivityScore = (metrics, activities) => {
  const resumeCount = Object.keys(metrics).length;
  const recentActivity = activities.filter(activity => {
    const activityDate = new Date(activity.timestamp);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return activityDate > weekAgo;
  }).length;
  
  // Simple productivity score based on recent activity and completion
  const baseScore = Math.min(resumeCount * 10, 50);
  const activityBonus = Math.min(recentActivity * 5, 30);
  const completionBonus = 20; // Assume some completion bonus
  
  return Math.min(baseScore + activityBonus + completionBonus, 100);
};

const getImprovementSuggestions = (metrics, performance) => {
  const suggestions = [];
  
  if (performance.totalResumes === 0) {
    suggestions.push('Create your first resume to get started');
  } else if (performance.totalResumes < 3) {
    suggestions.push('Create multiple versions of your resume for different roles');
  }
  
  if (performance.totalViews > 0 && performance.totalDownloads / performance.totalViews < 0.1) {
    suggestions.push('Consider improving your resume content to increase download rates');
  }
  
  const resumeIds = Object.keys(metrics);
  const incompletResumes = resumeIds.filter(id => {
    const completion = Object.values(metrics[id].completionStatus).filter(Boolean).length;
    return completion < 6; // Less than 75% complete
  });
  
  if (incompletResumes.length > 0) {
    suggestions.push(`Complete ${incompletResumes.length} unfinished resume(s)`);
  }
  
  return suggestions;
};
