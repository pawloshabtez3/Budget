// Performance monitoring utilities
export const performanceMonitor = {
  // Measure component render time
  measureRender: (componentName: string, fn: () => void) => {
    if (typeof performance !== 'undefined') {
      const start = performance.now();
      fn();
      const end = performance.now();
      console.log(`${componentName} render time: ${end - start}ms`);
    } else {
      fn();
    }
  },

  // Measure async operations
  measureAsync: async <T>(operationName: string, fn: () => Promise<T>): Promise<T> => {
    if (typeof performance !== 'undefined') {
      const start = performance.now();
      try {
        const result = await fn();
        const end = performance.now();
        console.log(`${operationName} completed in: ${end - start}ms`);
        return result;
      } catch (error) {
        const end = performance.now();
        console.error(`${operationName} failed after: ${end - start}ms`, error);
        throw error;
      }
    } else {
      return await fn();
    }
  },

  // Log Core Web Vitals
  logWebVitals: () => {
    if (typeof performance !== 'undefined' && 'getEntriesByType' in performance) {
      // First Contentful Paint
      const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
      if (fcpEntry) {
        console.log(`First Contentful Paint: ${fcpEntry.startTime}ms`);
      }

      // Largest Contentful Paint
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log(`Largest Contentful Paint: ${lastEntry.startTime}ms`);
      });
      
      try {
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        // LCP not supported
      }

      // Cumulative Layout Shift
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value;
          }
        }
        console.log(`Cumulative Layout Shift: ${clsValue}`);
      });

      try {
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (e) {
        // CLS not supported
      }
    }
  },

  // Memory usage monitoring
  logMemoryUsage: () => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      console.log('Memory Usage:', {
        used: `${Math.round(memory.usedJSHeapSize / 1048576)} MB`,
        total: `${Math.round(memory.totalJSHeapSize / 1048576)} MB`,
        limit: `${Math.round(memory.jsHeapSizeLimit / 1048576)} MB`
      });
    }
  },

  // Bundle size analysis
  analyzeBundleSize: () => {
    if (typeof navigator !== 'undefined' && 'connection' in navigator) {
      const connection = (navigator as any).connection;
      console.log('Network Info:', {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt
      });
    }
  }
};

// React performance hook
export const usePerformanceMonitor = (componentName: string) => {
  const measureRender = (fn: () => void) => {
    performanceMonitor.measureRender(componentName, fn);
  };

  const measureAsync = async <T>(operationName: string, fn: () => Promise<T>): Promise<T> => {
    return performanceMonitor.measureAsync(`${componentName}.${operationName}`, fn);
  };

  return { measureRender, measureAsync };
};

// Initialize performance monitoring
export const initPerformanceMonitoring = () => {
  if (process.env.NODE_ENV === 'development') {
    performanceMonitor.logWebVitals();
    
    // Log memory usage every 30 seconds
    setInterval(() => {
      performanceMonitor.logMemoryUsage();
    }, 30000);
  }
};