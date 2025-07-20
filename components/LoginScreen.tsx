import React from 'react';
import { useAuth } from '../context/AuthContext';
import { GoogleIcon, SparklesIcon } from './icons';

export const LoginScreen = (): React.ReactElement => {
  const { signInWithGoogle } = useAuth();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900 text-center px-4">
      <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white flex items-center">
        <SparklesIcon className="w-10 h-10 mr-3 text-indigo-500" />
        AI Budget Tracker
      </h1>
      <p className="mt-4 text-lg text-slate-600 dark:text-slate-300 max-w-md">
        Welcome! Sign in to take control of your finances with smart, AI-powered insights.
      </p>
      <div className="mt-8">
        <button
          onClick={signInWithGoogle}
          className="flex items-center justify-center px-6 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-md hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-900 transition-colors"
        >
          <GoogleIcon className="w-6 h-6 mr-3" />
          <span className="text-md font-semibold text-slate-800 dark:text-white">Sign in with Google</span>
        </button>
      </div>
    </div>
  );
};
