import '@testing-library/jest-dom';
import React from 'react';
import { vi } from 'vitest';
import 'jest-axe/extend-expect';

// Mock framer-motion to avoid issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    button: React.forwardRef((props: any, ref: any) => React.createElement('button', { ...props, ref })),
    div: React.forwardRef((props: any, ref: any) => React.createElement('div', { ...props, ref })),
    img: React.forwardRef((props: any, ref: any) => React.createElement('img', { ...props, ref })),
    span: React.forwardRef((props: any, ref: any) => React.createElement('span', { ...props, ref })),
    label: React.forwardRef((props: any, ref: any) => React.createElement('label', { ...props, ref })),
    header: React.forwardRef((props: any, ref: any) => React.createElement('header', { ...props, ref })),
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Sun: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'sun' }),
  Moon: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'moon' }),
  Monitor: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'monitor' }),
  Menu: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'menu' }),
  X: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'x' }),
  ChevronDown: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'chevron-down' }),
  ChevronRight: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'chevron-right' }),
  LogOut: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'log-out' }),
  User: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'user' }),
  DollarSign: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'dollar-sign' }),
  TrendingUp: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'trending-up' }),
  TrendingDown: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'trending-down' }),
  Wallet: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'wallet' }),
  PiggyBank: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'piggy-bank' }),
  Trophy: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'trophy' }),
  Target: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'target' }),
  Search: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'search' }),
  Edit3: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'edit-3' }),
  Filter: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'filter' }),
  Plus: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'plus' }),
  ArrowRight: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'arrow-right' }),
  Loader2: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'loader-2' }),
  CheckCircle: (props: any) => React.createElement('svg', { ...props, 'data-lucide': 'check-circle' }),
}));