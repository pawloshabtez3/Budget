# Project Structure

## Root Level
- `App.tsx` - Main application component with routing logic
- `index.tsx` - React application entry point
- `types.ts` - Global TypeScript type definitions
- `index.html` - HTML template
- `vite.config.ts` - Vite configuration with path aliases

## Core Directories

### `/components`
React components organized by functionality:
- `Header.tsx` - Application header with navigation
- `LoginScreen.tsx` - Authentication interface
- `BudgetSummary.tsx` - Financial overview display
- `TransactionForm.tsx` - Form for adding transactions
- `TransactionList.tsx` - List view of all transactions
- `BudgetChart.tsx` - Data visualization component
- `icons.tsx` - Reusable icon components

### `/context`
React Context providers for state management:
- `AuthContext.tsx` - Authentication state and methods
- `FinanceContext.tsx` - Financial data and transaction management

### `/firebase`
Firebase configuration and setup:
- `config.ts` - Firebase initialization and exports

### `/services`
External service integrations:
- `geminiService.ts` - Google Gemini AI integration

### `/utils`
Utility functions:
- `formatCurrency.ts` - Currency formatting helpers

### `/functions`
Firebase Cloud Functions (optional):
- Contains Node.js backend functions
- Separate package.json and TypeScript configuration

## Architecture Patterns

### State Management
- **Context API** for global state (Auth, Finance)
- **Custom hooks** (useAuth, useFinance) for accessing context
- **Real-time subscriptions** via Firestore onSnapshot

### Component Organization
- **Provider pattern** for context wrapping
- **Compound components** for complex UI sections
- **Separation of concerns** between UI and business logic

### Data Flow
1. Firebase Auth manages user authentication
2. FinanceContext subscribes to user-specific Firestore collections
3. Components consume context via custom hooks
4. Real-time updates propagate automatically through subscriptions

### File Naming Conventions
- **PascalCase** for React components
- **camelCase** for utilities and services
- **kebab-case** for configuration files
- **Descriptive names** that indicate component purpose