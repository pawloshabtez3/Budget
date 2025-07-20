import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
    return {
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              // Vendor chunks
              'react-vendor': ['react', 'react-dom'],
              'animation-vendor': ['framer-motion'],
              'chart-vendor': ['recharts'],
              'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
              'ai-vendor': ['@google/genai'],
              'ui-vendor': ['lucide-react', 'react-hot-toast', 'class-variance-authority', 'clsx'],
              
              // Feature chunks
              'charts': [
                './components/BudgetChart.tsx',
                './components/DonutChart.tsx',
                './components/AreaChart.tsx',
                './components/BarChart.tsx'
              ],
              'gamification': [
                './context/GamificationContext.tsx',
                './components/gamification/ProgressRing.tsx',
                './components/gamification/AchievementBadge.tsx',
                './components/gamification/StreakCounter.tsx'
              ],
              'onboarding': [
                './components/OnboardingModal.tsx',
                './components/QuickStartGuide.tsx',
                './components/OnboardingCompletionReward.tsx',
                './hooks/useOnboarding.ts'
              ]
            }
          }
        },
        chunkSizeWarningLimit: 1000,
        sourcemap: false,
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: mode === 'production',
            drop_debugger: mode === 'production'
          }
        }
      },
      optimizeDeps: {
        include: [
          'react',
          'react-dom',
          'framer-motion',
          'lucide-react',
          'recharts',
          'react-hot-toast'
        ]
      }
    };
});
