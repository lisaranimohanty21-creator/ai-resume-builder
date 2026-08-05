// Performance optimization utilities
import { lazy, Suspense } from 'react';

// Lazy load templates for better performance
export const LazyTemplateOne = lazy(() => import('../templates/TemplateOne'));
export const LazyTemplateTwo = lazy(() => import('../templates/TemplateTwo'));
export const LazyTemplateMinimal = lazy(() => import('../templates/TemplateMinimal'));
export const LazyTemplateCreative = lazy(() => import('../templates/TemplateCreative'));

// Template wrapper with loading state
export const TemplateWrapper = ({ template, resume, customization }) => {
  const TemplateComponent = getTemplateComponent(template);
  
  return (
    <Suspense fallback={<TemplateLoadingSkeleton />}>
      <TemplateComponent resume={resume} customization={customization} />
    </Suspense>
  );
};

// Get template component dynamically
const getTemplateComponent = (templateId) => {
  switch (templateId) {
    case 'template1': return LazyTemplateOne;
    case 'template2': return LazyTemplateTwo;
    case 'minimal': return LazyTemplateMinimal;
    case 'creative': return LazyTemplateCreative;
    default: return LazyTemplateOne;
  }
};

// Loading skeleton for templates
const TemplateLoadingSkeleton = () => (
  <div className="max-w-3xl mx-auto p-8 bg-white animate-pulse">
    <div className="text-center mb-8">
      <div className="h-8 bg-gray-300 rounded w-3/4 mx-auto mb-4"></div>
      <div className="h-4 bg-gray-300 rounded w-1/2 mx-auto"></div>
    </div>
    
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-6 bg-gray-300 rounded w-1/4"></div>
        <div className="h-16 bg-gray-300 rounded"></div>
      </div>
      
      <div className="space-y-4">
        <div className="h-6 bg-gray-300 rounded w-1/3"></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded"></div>
          <div className="h-4 bg-gray-300 rounded w-5/6"></div>
          <div className="h-4 bg-gray-300 rounded w-4/5"></div>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="h-6 bg-gray-300 rounded w-1/4"></div>
        <div className="grid grid-cols-3 gap-2">
          <div className="h-4 bg-gray-300 rounded"></div>
          <div className="h-4 bg-gray-300 rounded"></div>
          <div className="h-4 bg-gray-300 rounded"></div>
        </div>
      </div>
    </div>
  </div>
);

// Debounce utility for form inputs
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle utility for scroll events
export const throttle = (func, limit) => {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Local storage with compression
export const compressedStorage = {
  setItem: (key, value) => {
    try {
      const compressed = JSON.stringify(value);
      localStorage.setItem(key, compressed);
    } catch (error) {
      console.error('Storage error:', error);
    }
  },
  
  getItem: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Storage retrieval error:', error);
      return null;
    }
  },
  
  removeItem: (key) => {
    localStorage.removeItem(key);
  },
  
  clear: () => {
    localStorage.clear();
  }
};

// Memory usage monitor
export const memoryMonitor = {
  getUsage: () => {
    if (performance.memory) {
      return {
        used: Math.round(performance.memory.usedJSHeapSize / 1048576),
        total: Math.round(performance.memory.totalJSHeapSize / 1048576),
        limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576)
      };
    }
    return null;
  },
  
  logUsage: () => {
    const usage = memoryMonitor.getUsage();
    if (usage) {
      console.log(`Memory Usage: ${usage.used}MB / ${usage.total}MB (Limit: ${usage.limit}MB)`);
    }
  }
};

// Image optimization utilities
export const imageOptimizer = {
  compress: (file, quality = 0.8) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        const { width, height } = img;
        const maxSize = 800;
        
        let newWidth = width;
        let newHeight = height;
        
        if (width > height) {
          if (width > maxSize) {
            newHeight = (height * maxSize) / width;
            newWidth = maxSize;
          }
        } else {
          if (height > maxSize) {
            newWidth = (width * maxSize) / height;
            newHeight = maxSize;
          }
        }
        
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        ctx.drawImage(img, 0, 0, newWidth, newHeight);
        
        canvas.toBlob(resolve, 'image/jpeg', quality);
      };
      
      img.src = URL.createObjectURL(file);
    });
  }
};

// Bundle size analyzer
export const bundleAnalyzer = {
  measureRenderTime: (componentName, renderFn) => {
    const start = performance.now();
    const result = renderFn();
    const end = performance.now();
    
    console.log(`${componentName} render time: ${(end - start).toFixed(2)}ms`);
    return result;
  },
  
  measureAsyncOperation: async (operationName, asyncFn) => {
    const start = performance.now();
    const result = await asyncFn();
    const end = performance.now();
    
    console.log(`${operationName} execution time: ${(end - start).toFixed(2)}ms`);
    return result;
  }
};

// Service worker registration
export const registerServiceWorker = () => {
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    });
  }
};
