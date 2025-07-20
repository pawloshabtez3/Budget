# Technology Stack

## Frontend Framework
- **React 19.1.0** with TypeScript
- **Vite** as build tool and dev server
- **React Hot Toast** for notifications
- **Recharts** for data visualization

## Backend & Services
- **Firebase** for backend services:
  - Firestore for real-time database
  - Firebase Auth with Google provider
  - Firebase Functions (optional deployment target)
- **Google Gemini AI** for budgeting advice via @google/genai

## Development Tools
- **TypeScript 5.7.2** with strict mode enabled
- **Vite 6.2.0** for fast development and building
- **ESLint** for code linting (in functions directory)

## Environment Configuration
- Uses `.env.local` for local development
- Environment variables:
  - `VITE_GEMINI_API_KEY` - Google Gemini API key
  - `VITE_FIREBASE_*` - Firebase configuration variables

## Common Commands

### Development
```bash
npm install          # Install dependencies
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Firebase (if using Firebase CLI)
```bash
firebase serve       # Serve locally with Firebase
firebase deploy      # Deploy to Firebase hosting
```

## Build Configuration
- **Module system**: ESNext with bundler resolution
- **Target**: ES2020
- **Path aliases**: `@/*` maps to project root
- **JSX**: React JSX transform
- **Strict TypeScript** with unused variable checks