// PWA configuration and mobile optimization
export const pwaConfig = {
  name: 'ATS Resume Builder',
  short_name: 'ResumeBuilder',
  description: 'Build ATS-friendly resumes with AI assistance',
  theme_color: '#2563eb',
  background_color: '#ffffff',
  display: 'standalone',
  orientation: 'portrait',
  scope: '/',
  start_url: '/',
  icons: [
    {
      src: '/icons/icon-72x72.png',
      sizes: '72x72',
      type: 'image/png'
    },
    {
      src: '/icons/icon-96x96.png',
      sizes: '96x96',
      type: 'image/png'
    },
    {
      src: '/icons/icon-128x128.png',
      sizes: '128x128',
      type: 'image/png'
    },
    {
      src: '/icons/icon-144x144.png',
      sizes: '144x144',
      type: 'image/png'
    },
    {
      src: '/icons/icon-152x152.png',
      sizes: '152x152',
      type: 'image/png'
    },
    {
      src: '/icons/icon-192x192.png',
      sizes: '192x192',
      type: 'image/png'
    },
    {
      src: '/icons/icon-384x384.png',
      sizes: '384x384',
      type: 'image/png'
    },
    {
      src: '/icons/icon-512x512.png',
      sizes: '512x512',
      type: 'image/png'
    }
  ]
};

// Mobile-specific utilities
export const mobileUtils = {
  // Detect if running as PWA
  isPWA: () => {
    return window.matchMedia('(display-mode: standalone)').matches ||
           window.navigator.standalone === true;
  },
  
  // Detect mobile device
  isMobile: () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  },
  
  // Get device info
  getDeviceInfo: () => {
    const ua = navigator.userAgent;
    let device = 'desktop';
    
    if (/tablet|ipad|playbook|silk/i.test(ua)) {
      device = 'tablet';
    } else if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/i.test(ua)) {
      device = 'mobile';
    }
    
    return {
      device,
      userAgent: ua,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      orientation: window.screen.orientation?.type || 'unknown'
    };
  },
  
  // Optimize for mobile performance
  optimizeForMobile: () => {
    // Disable hover effects on mobile
    if (mobileUtils.isMobile()) {
      document.body.classList.add('mobile-device');
    }
    
    // Handle viewport meta tag
    const viewport = document.querySelector('meta[name=viewport]');
    if (viewport) {
      viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
    }
    
    // Add touch-friendly styles
    document.documentElement.style.setProperty('--touch-target-size', '44px');
  }
};

// Offline functionality
export const offlineManager = {
  // Cache strategies
  cacheStrategies: {
    NETWORK_FIRST: 'network-first',
    CACHE_FIRST: 'cache-first',
    STALE_WHILE_REVALIDATE: 'stale-while-revalidate'
  },
  
  // Check online status
  isOnline: () => navigator.onLine,
  
  // Setup offline listeners
  setupOfflineHandling: () => {
    window.addEventListener('online', () => {
      console.log('App is back online');
      // Sync any pending changes
      offlineManager.syncPendingChanges();
    });
    
    window.addEventListener('offline', () => {
      console.log('App is now offline');
      // Show offline indicator
      offlineManager.showOfflineIndicator();
    });
  },
  
  // Show offline indicator
  showOfflineIndicator: () => {
    const indicator = document.createElement('div');
    indicator.id = 'offline-indicator';
    indicator.innerHTML = `
      <div style="
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: #f59e0b;
        color: white;
        padding: 8px;
        text-align: center;
        z-index: 9999;
        font-size: 14px;
      ">
        📱 You're offline. Changes will be saved locally and synced when reconnected.
      </div>
    `;
    document.body.prepend(indicator);
  },
  
  // Hide offline indicator
  hideOfflineIndicator: () => {
    const indicator = document.getElementById('offline-indicator');
    if (indicator) {
      indicator.remove();
    }
  },
  
  // Store data offline
  storeOffline: (key, data) => {
    try {
      localStorage.setItem(`offline_${key}`, JSON.stringify({
        data,
        timestamp: Date.now(),
        synced: false
      }));
    } catch (error) {
      console.error('Failed to store offline data:', error);
    }
  },
  
  // Get offline data
  getOffline: (key) => {
    try {
      const item = localStorage.getItem(`offline_${key}`);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Failed to retrieve offline data:', error);
      return null;
    }
  },
  
  // Sync pending changes
  syncPendingChanges: async () => {
    const keys = Object.keys(localStorage).filter(key => 
      key.startsWith('offline_') && !localStorage.getItem(key)?.synced
    );
    
    for (const key of keys) {
      try {
        const item = JSON.parse(localStorage.getItem(key));
        if (!item.synced) {
          // Sync to server (implementation depends on API)
          console.log('Syncing offline data:', key, item.data);
          
          // Mark as synced
          item.synced = true;
          localStorage.setItem(key, JSON.stringify(item));
        }
      } catch (error) {
        console.error('Failed to sync offline data:', error);
      }
    }
  }
};

// Push notifications (for future implementation)
export const pushNotifications = {
  // Request permission
  requestPermission: async () => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }
    
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  },
  
  // Send local notification
  sendNotification: (title, options = {}) => {
    if (Notification.permission === 'granted') {
      return new Notification(title, {
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        ...options
      });
    }
  },
  
  // Schedule notification
  scheduleNotification: (title, options, delay) => {
    setTimeout(() => {
      pushNotifications.sendNotification(title, options);
    }, delay);
  }
};

// App installation
export const appInstall = {
  // PWA install prompt
  deferredPrompt: null,
  
  // Setup install prompt
  setupInstallPrompt: () => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      appInstall.deferredPrompt = e;
      
      // Show custom install button
      appInstall.showInstallButton();
    });
    
    window.addEventListener('appinstalled', () => {
      console.log('PWA was installed');
      appInstall.deferredPrompt = null;
      appInstall.hideInstallButton();
    });
  },
  
  // Show install button
  showInstallButton: () => {
    const installButton = document.getElementById('pwa-install-button');
    if (installButton) {
      installButton.style.display = 'block';
    }
  },
  
  // Hide install button
  hideInstallButton: () => {
    const installButton = document.getElementById('pwa-install-button');
    if (installButton) {
      installButton.style.display = 'none';
    }
  },
  
  // Trigger install
  install: async () => {
    if (appInstall.deferredPrompt) {
      appInstall.deferredPrompt.prompt();
      const { outcome } = await appInstall.deferredPrompt.userChoice;
      console.log('Install prompt outcome:', outcome);
      appInstall.deferredPrompt = null;
    }
  }
};

// Touch gestures for mobile
export const touchGestures = {
  // Swipe detection
  detectSwipe: (element, callback) => {
    let startX, startY, endX, endY;
    
    element.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    });
    
    element.addEventListener('touchend', (e) => {
      endX = e.changedTouches[0].clientX;
      endY = e.changedTouches[0].clientY;
      
      const deltaX = endX - startX;
      const deltaY = endY - startY;
      const minSwipeDistance = 50;
      
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        const direction = deltaX > 0 ? 'right' : 'left';
        callback(direction);
      } else if (Math.abs(deltaY) > minSwipeDistance) {
        const direction = deltaY > 0 ? 'down' : 'up';
        callback(direction);
      }
    });
  },
  
  // Pinch zoom detection
  detectPinch: (element, callback) => {
    let initialDistance = 0;
    
    element.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        initialDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    });
    
    element.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        const currentDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        
        const scale = currentDistance / initialDistance;
        callback(scale);
      }
    });
  }
};
