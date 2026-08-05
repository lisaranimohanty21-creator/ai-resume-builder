/**
 * DEPRECATED: Real-time Collaboration System
 * 
 * ⚠️ WARNING: This file is NOT currently used in the application.
 * 
 * This was an experimental real-time collaboration feature that was never integrated.
 * The application currently only supports single-user local editing.
 * 
 * TODO: Either:
 * 1. Delete this file if collaboration is not needed
 * 2. Implement proper collaboration with WebSockets/Firebase
 * 3. Use a third-party solution (Liveblocks, Yjs, etc.)
 * 
 * Last reviewed: October 15, 2025
 */

// Real-time collaboration and sharing features
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// Collaboration store
export const useCollaborationStore = create(
  subscribeWithSelector(
    (set, get) => ({
      // Active collaborators
      activeCollaborators: {},
      
      // Real-time comments
      comments: {},
      
      // Share resume with others
      shareResume: () => {
        // TODO: Implement backend sharing functionality
        console.warn('Sharing not yet implemented');
        return `${window.location.origin}/shared/example`;
      },
      
      // Access shared resume
      accessSharedResume: () => {
        // TODO: Implement backend sharing functionality
        throw new Error('Sharing not yet implemented');
      },
      
      // Add comment to resume
      addComment: (resumeId, comment) => {
        const commentId = `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const commentData = {
          id: commentId,
          resumeId,
          text: comment.text,
          author: comment.author,
          timestamp: new Date().toISOString(),
          position: comment.position, // { section, x, y }
          resolved: false,
          replies: []
        };
        
        const comments = get().comments;
        if (!comments[resumeId]) {
          comments[resumeId] = [];
        }
        
        comments[resumeId].push(commentData);
        
        set({ comments });
        
        return commentId;
      },
      
      // Reply to comment
      replyToComment: (resumeId, commentId, reply) => {
        const comments = get().comments;
        if (!comments[resumeId]) return;
        
        const comment = comments[resumeId].find(c => c.id === commentId);
        if (!comment) return;
        
        const replyData = {
          id: `reply_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          text: reply.text,
          author: reply.author,
          timestamp: new Date().toISOString()
        };
        
        comment.replies.push(replyData);
        
        set({ comments });
      },
      
      // Resolve comment
      resolveComment: (resumeId, commentId) => {
        const comments = get().comments;
        if (!comments[resumeId]) return;
        
        const comment = comments[resumeId].find(c => c.id === commentId);
        if (comment) {
          comment.resolved = true;
        }
        
        set({ comments });
      },
      
      // Get comments for resume
      getComments: (resumeId) => {
        return get().comments[resumeId] || [];
      },
      
      // Version control
      createVersion: (resumeId, versionName, changes) => {
        const versionId = `version_${Date.now()}`;
        const versionData = {
          id: versionId,
          name: versionName || `Version ${Date.now()}`,
          changes,
          createdAt: new Date().toISOString(),
          author: 'Current User' // Should be actual user
        };
        
        // Store version data (implementation depends on storage strategy)
        console.log('Version created:', versionData);
        
        return versionId;
      }
    })
  )
);

// Collaboration hooks
export const useRealtimeCollaboration = (resumeId) => {
  const {
    activeCollaborators,
    addComment,
    replyToComment,
    resolveComment,
    getComments
  } = useCollaborationStore();
  
  return {
    comments: getComments(resumeId),
    activeCollaborators: activeCollaborators[resumeId] || [],
    addComment: (comment) => addComment(resumeId, comment),
    replyToComment: (commentId, reply) => replyToComment(resumeId, commentId, reply),
    resolveComment: (commentId) => resolveComment(resumeId, commentId)
  };
};

// Export and sharing utilities
export const exportUtils = {
  // Generate shareable link
  generateShareableLink: (resumeId, options = {}) => {
    const { 
      allowDownload = true, 
      requirePassword = false, 
      expiryDays = 7 
    } = options;
    
    const shareToken = btoa(JSON.stringify({
      resumeId,
      allowDownload,
      requirePassword,
      createdAt: Date.now(),
      expiryDays
    }));
    
    return `${window.location.origin}/share/${shareToken}`;
  },
  
  // Create PDF with watermark for sharing
  generateWatermarkedPDF: async (resumeHTML, watermarkText = 'Preview Only') => {
    // Implementation would depend on PDF generation library
    console.log('Generating watermarked PDF with text:', watermarkText);
    return resumeHTML; // Placeholder
  },
  
  // Export resume data for backup
  exportResumeData: (resumeData) => {
    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      resumeData,
      metadata: {
        appVersion: '1.0.0',
        exportFormat: 'json'
      }
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `resume_${resumeData.personalInfo?.name || 'export'}_${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  },
  
  // Import resume data
  importResumeData: (jsonFile) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const importData = JSON.parse(e.target.result);
          
          // Validate import data
          if (!importData.resumeData) {
            throw new Error('Invalid resume data format');
          }
          
          resolve(importData.resumeData);
        } catch (error) {
          reject(new Error('Failed to parse resume data: ' + error.message));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(jsonFile);
    });
  }
};

// Real-time synchronization (placeholder for future WebSocket integration)
export const realtimeSync = {
  connect: (resumeId, userId) => {
    console.log(`Connecting to real-time sync for resume ${resumeId}, user ${userId}`);
    // WebSocket connection would go here
  },
  
  disconnect: () => {
    console.log('Disconnecting from real-time sync');
    // WebSocket disconnection would go here
  },
  
  broadcastChange: (resumeId, change) => {
    console.log(`Broadcasting change for resume ${resumeId}:`, change);
    // Send change to all connected clients
  },
  
  onReceiveChange: () => {
    console.log('Setting up change listener');
    // TODO: Implement real-time collaboration
    return () => {}; // Cleanup function
  }
};
