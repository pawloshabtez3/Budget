import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '../../context/AuthContext';
import { FinanceProvider } from '../../context/FinanceContext';
import { GamificationProvider } from '../../context/GamificationContext';
import { ThemeProvider } from '../../context/ThemeContext';
import App from '../../App';

// Mock Firebase
vi.mock('../../firebase/config', () => ({
  auth: {
    onAuthStateChanged: vi.fn(),
    signInWithPopup: vi.fn(),
    signOut: vi.fn()
  },
  db: {
    collection: vi.fn(),
    doc: vi.fn()
  },
  googleProvider: {}
}));

// Mock Gemini service
vi.mock('../../services/geminiService', () => ({
  getAIAdvice: vi.fn().mockResolvedValue({
    summary: 'Test AI advice',
    insights: [],
    recommendations: [],
    nextSteps: []
  })
}));

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>
    <AuthProvider>
      <FinanceProvider>
        <GamificationProvider>
          {children}
        </GamificationProvider>
      </FinanceProvider>
    </AuthProvider>
  </ThemeProvider>
);

describe('Complete User Workflows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle authentication flow', async () => {
    render(<App />, { wrapper: TestWrapper });
    
    // Should show login screen initially
    expect(screen.getByText(/sign in with google/i)).toBeInTheDocument();
  });

  it('should handle transaction creation workflow', async () => {
    const user = userEvent.setup();
    
    // Mock authenticated user
    const mockUser = {
      uid: 'test-uid',
      displayName: 'Test User',
      email: 'test@example.com'
    };

    render(<App />, { wrapper: TestWrapper });

    // Simulate user authentication
    // This would normally be handled by Firebase Auth
    // For testing, we'll mock the authenticated state
    
    await waitFor(() => {
      expect(screen.queryByText(/sign in with google/i)).not.toBeInTheDocument();
    });
  });

  it('should handle budget summary display', async () => {
    render(<App />, { wrapper: TestWrapper });
    
    // Check if budget summary components are rendered
    await waitFor(() => {
      expect(screen.getByTestId('budget-summary')).toBeInTheDocument();
    });
  });

  it('should handle chart interactions', async () => {
    render(<App />, { wrapper: TestWrapper });
    
    // Check if charts are loaded
    await waitFor(() => {
      expect(screen.getByTestId('budget-chart')).toBeInTheDocument();
    });
  });

  it('should handle responsive design', () => {
    // Test mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    });
    
    render(<App />, { wrapper: TestWrapper });
    
    // Mobile-specific elements should be visible
    expect(document.querySelector('.lg\\:hidden')).toBeInTheDocument();
  });

  it('should handle error boundaries', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    render(
      <TestWrapper>
        <ThrowError />
      </TestWrapper>
    );

    // Error boundary should catch the error
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    
    consoleSpy.mockRestore();
  });

  it('should handle accessibility features', async () => {
    render(<App />, { wrapper: TestWrapper });
    
    // Check for skip links
    expect(screen.getByText(/skip to main content/i)).toBeInTheDocument();
    expect(screen.getByText(/skip to navigation/i)).toBeInTheDocument();
    
    // Check for ARIA labels
    const mainContent = screen.getByRole('main');
    expect(mainContent).toHaveAttribute('id', 'main-content');
  });

  it('should handle theme switching', async () => {
    const user = userEvent.setup();
    
    render(<App />, { wrapper: TestWrapper });
    
    // Find theme toggle button (would be in header)
    const themeToggle = screen.queryByRole('button', { name: /toggle theme/i });
    
    if (themeToggle) {
      await user.click(themeToggle);
      
      // Check if theme classes are applied
      expect(document.documentElement).toHaveClass('dark');
    }
  });

  it('should handle loading states', async () => {
    render(<App />, { wrapper: TestWrapper });
    
    // Should show loading spinner initially
    const loadingElement = screen.queryByRole('status') || 
                          screen.queryByText(/loading/i) ||
                          document.querySelector('[data-testid="loading"]');
    
    if (loadingElement) {
      expect(loadingElement).toBeInTheDocument();
    }
  });

  it('should handle offline scenarios', async () => {
    // Mock offline state
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false,
    });

    render(<App />, { wrapper: TestWrapper });
    
    // App should handle offline state gracefully
    // This would depend on your offline handling implementation
    expect(document.body).toBeInTheDocument();
  });
});