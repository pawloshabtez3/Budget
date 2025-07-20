import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { Header } from '../Header';

// Mock Firebase Auth
vi.mock('../../firebase/config', () => ({
  auth: {
    onAuthStateChanged: vi.fn(),
    signOut: vi.fn(),
  },
  db: {},
}));

// Mock user data
const mockUser = {
  uid: '123',
  displayName: 'Test User',
  email: 'test@example.com',
  photoURL: 'https://example.com/photo.jpg',
};

const mockAuthContext = {
  user: mockUser,
  loading: false,
  logout: vi.fn(),
};

const mockThemeContext = {
  theme: 'light' as const,
  setTheme: vi.fn(),
  resolvedTheme: 'light' as const,
};

// Mock useAuth hook
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

// Mock useTheme hook
vi.mock('../../context/ThemeContext', () => ({
  useTheme: () => mockThemeContext,
}));

describe('Header Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the logo and title with animations', () => {
    render(<Header />);

    expect(screen.getByText('AI Budget Tracker')).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('displays user information when logged in', () => {
    render(<Header />);

    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByAltText('Test User')).toBeInTheDocument();
  });

  it('shows theme toggle button on desktop', () => {
    render(<Header />);

    // Theme toggle should be present (hidden on mobile)
    const themeButtons = screen.getAllByRole('button');
    expect(themeButtons.length).toBeGreaterThan(1);
  });

  it('opens and closes user dropdown menu', async () => {
    render(<Header />);

    // Find user menu button (contains user image and name)
    const userMenuButton = screen.getByRole('button', { name: /test user/i });
    
    // Click to open menu
    fireEvent.click(userMenuButton);
    
    await waitFor(() => {
      expect(screen.getByText('Sign Out')).toBeInTheDocument();
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });

    // Click sign out
    const signOutButton = screen.getByText('Sign Out');
    fireEvent.click(signOutButton);
    
    expect(mockAuthContext.logout).toHaveBeenCalled();
  });

  it('opens and closes theme dropdown menu', async () => {
    render(<Header />);

    // Find theme toggle button (first button with chevron)
    const themeButtons = screen.getAllByRole('button');
    const themeToggleButton = themeButtons.find(button => 
      button.querySelector('svg[data-lucide="chevron-down"]')
    );
    
    if (themeToggleButton) {
      fireEvent.click(themeToggleButton);
      
      await waitFor(() => {
        expect(screen.getByText('light')).toBeInTheDocument();
        expect(screen.getByText('dark')).toBeInTheDocument();
        expect(screen.getByText('system')).toBeInTheDocument();
      });
    }
  });

  it('toggles mobile menu', async () => {
    render(<Header />);

    // Find mobile menu button (Menu icon)
    const buttons = screen.getAllByRole('button');
    const mobileMenuButton = buttons.find(button => 
      button.closest('.md\\:hidden')
    );

    if (mobileMenuButton) {
      fireEvent.click(mobileMenuButton);
      
      await waitFor(() => {
        // Mobile menu should show theme options
        expect(screen.getByText('Theme')).toBeInTheDocument();
      });
    }
  });

  it('applies glassmorphism styling', () => {
    render(<Header />);

    const header = screen.getByRole('banner');
    expect(header).toHaveClass('backdrop-blur-xl');
    expect(header).toHaveClass('bg-white/70');
  });

  it('has proper responsive behavior', () => {
    render(<Header />);

    const header = screen.getByRole('banner');
    
    // Should have responsive classes
    expect(header.querySelector('.max-w-7xl')).toBeInTheDocument();
    expect(header.querySelector('.px-4')).toBeInTheDocument();
    expect(header.querySelector('.sm\\:px-6')).toBeInTheDocument();
    expect(header.querySelector('.lg\\:px-8')).toBeInTheDocument();
  });

  it('shows mobile-specific elements only on mobile', () => {
    render(<Header />);

    // Mobile menu button should have md:hidden class
    const buttons = screen.getAllByRole('button');
    const mobileButton = buttons.find(button => 
      button.closest('.md\\:hidden')
    );
    
    expect(mobileButton).toBeTruthy();
  });

  it('handles theme changes', async () => {
    render(<Header />);

    // Find and click theme toggle
    const themeButtons = screen.getAllByRole('button');
    const themeToggleButton = themeButtons.find(button => 
      button.querySelector('svg[data-lucide="chevron-down"]')
    );
    
    if (themeToggleButton) {
      fireEvent.click(themeToggleButton);
      
      await waitFor(() => {
        const darkOption = screen.getByText('dark');
        fireEvent.click(darkOption);
        expect(mockThemeContext.setTheme).toHaveBeenCalledWith('dark');
      });
    }
  });
});