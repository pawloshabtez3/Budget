import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SparklesIcon } from './icons';
import { Sun, Moon, Monitor, Menu, X, ChevronDown, LogOut, User, Settings } from 'lucide-react';
import { UserPreferencesModal } from './UserPreferencesModal';
import { createAriaAttributes, generateId, handleKeyboardNavigation, focusUtils, createScreenReaderText } from '../utils/accessibility';

export const Header = (): React.ReactElement => {
    const { user, logout } = useAuth();
    const { theme, setTheme } = useTheme();
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
    const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

    // Generate unique IDs for accessibility
    const themeMenuId = generateId('theme-menu');
    const userMenuId = generateId('user-menu');
    const mobileMenuId = generateId('mobile-menu');

    const themeIcons = {
        light: Sun,
        dark: Moon,
        system: Monitor,
    };

    const ThemeIcon = themeIcons[theme];

    // Handle keyboard navigation for menus
    const handleMenuKeyDown = (event: React.KeyboardEvent, closeMenu: () => void) => {
        handleKeyboardNavigation(event, {
            ESCAPE: closeMenu,
        });
    };

    return (
        <motion.header 
            role="banner"
            className="sticky top-0 z-50 w-full border-b border-white/10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-slate-900/60"
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo Section */}
                    <motion.div 
                        className="flex items-center"
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                        <motion.div
                            animate={{ 
                                scale: [1, 1.1, 1],
                                rotate: [0, 5, -5, 0]
                            }}
                            transition={{ 
                                duration: 2,
                                repeat: Infinity,
                                repeatDelay: 3
                            }}
                        >
                            <SparklesIcon className="w-8 h-8 mr-3 text-indigo-500 drop-shadow-sm" />
                        </motion.div>
                        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                            AI Budget Tracker
                        </h1>
                    </motion.div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-4">
                        {/* Theme Toggle */}
                        <div className="relative">
                            <motion.button
                                onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
                                className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-white/20 dark:border-slate-700/50 hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                aria-label="Theme selection"
                                aria-expanded={isThemeMenuOpen}
                                aria-haspopup="menu"
                                aria-controls={themeMenuId}
                                onKeyDown={(e) => handleMenuKeyDown(e, () => setIsThemeMenuOpen(false))}
                            >
                                <ThemeIcon className="w-4 h-4" aria-hidden="true" />
                                <ChevronDown className={`w-4 h-4 transition-transform ${isThemeMenuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                                {createScreenReaderText(`Current theme: ${theme}`)}
                            </motion.button>

                            <AnimatePresence>
                                {isThemeMenuOpen && (
                                    <motion.div
                                        id={themeMenuId}
                                        role="menu"
                                        aria-labelledby="theme-toggle-button"
                                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                        className="absolute right-0 mt-2 w-36 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-lg shadow-lg border border-white/20 dark:border-slate-700/50 py-1"
                                        onKeyDown={(e) => handleMenuKeyDown(e, () => setIsThemeMenuOpen(false))}
                                    >
                                        {(['light', 'dark', 'system'] as const).map((themeOption) => {
                                            const Icon = themeIcons[themeOption];
                                            return (
                                                <motion.button
                                                    key={themeOption}
                                                    onClick={() => {
                                                        setTheme(themeOption);
                                                        setIsThemeMenuOpen(false);
                                                    }}
                                                    className={`w-full flex items-center space-x-2 px-3 py-2 text-sm hover:bg-white/50 dark:hover:bg-slate-700/50 transition-colors ${
                                                        theme === themeOption ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'
                                                    }`}
                                                    whileHover={{ x: 4 }}
                                                    disabled={isTransitioning}
                                                >
                                                    <Icon className="w-4 h-4" />
                                                    <span className="capitalize">{themeOption}</span>
                                                </motion.button>
                                            );
                                        })}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* User Menu */}
                        {user && (
                            <div className="relative">
                                <motion.button
                                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                    className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-white/20 dark:border-slate-700/50 hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    aria-label={`User menu for ${user.displayName}`}
                                    aria-expanded={isUserMenuOpen}
                                    aria-haspopup="menu"
                                    aria-controls={userMenuId}
                                    onKeyDown={(e) => handleMenuKeyDown(e, () => setIsUserMenuOpen(false))}
                                >
                                    <img
                                        src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}&background=random`}
                                        alt=""
                                        className="w-8 h-8 rounded-full ring-2 ring-white/20 dark:ring-slate-700/50"
                                        role="presentation"
                                    />
                                    <span className="hidden lg:block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        {user.displayName}
                                    </span>
                                    <ChevronDown className={`w-4 h-4 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                                </motion.button>

                                <AnimatePresence>
                                    {isUserMenuOpen && (
                                        <motion.div
                                            id={userMenuId}
                                            role="menu"
                                            aria-labelledby="user-menu-button"
                                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                            className="absolute right-0 mt-2 w-48 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-lg shadow-lg border border-white/20 dark:border-slate-700/50 py-1"
                                            onKeyDown={(e) => handleMenuKeyDown(e, () => setIsUserMenuOpen(false))}
                                        >
                                            <div className="px-3 py-2 border-b border-white/10 dark:border-slate-700/50">
                                                <p className="text-sm font-medium text-slate-900 dark:text-white">{user.displayName}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                                            </div>
                                            <motion.button
                                                onClick={() => {
                                                    setIsPreferencesOpen(true);
                                                    setIsUserMenuOpen(false);
                                                }}
                                                className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-700/50 transition-colors"
                                                whileHover={{ x: 4 }}
                                            >
                                                <Settings className="w-4 h-4" />
                                                <span>Preferences</span>
                                            </motion.button>
                                            <motion.button
                                                onClick={logout}
                                                className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                whileHover={{ x: 4 }}
                                            >
                                                <LogOut className="w-4 h-4" />
                                                <span>Sign Out</span>
                                            </motion.button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <motion.button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="p-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-white/20 dark:border-slate-700/50 touch-manipulation"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                        >
                            {isMobileMenuOpen ? (
                                <X className="w-5 h-5" />
                            ) : (
                                <Menu className="w-5 h-5" />
                            )}
                        </motion.button>
                    </div>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="md:hidden border-t border-white/10 dark:border-slate-700/50 py-4"
                        >
                            {user && (
                                <div className="flex items-center space-x-3 px-4 py-3 mb-4 bg-white/30 dark:bg-slate-800/30 rounded-lg">
                                    <img
                                        src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}&background=random`}
                                        alt={user.displayName || 'User'}
                                        className="w-10 h-10 rounded-full ring-2 ring-white/20 dark:ring-slate-700/50"
                                    />
                                    <div>
                                        <p className="text-sm font-medium text-slate-900 dark:text-white">{user.displayName}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                                    </div>
                                </div>
                            )}

                            {/* Mobile Theme Toggle */}
                            <div className="px-4 py-2">
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Theme</p>
                                <div className="grid grid-cols-3 gap-2">
                                    {(['light', 'dark', 'system'] as const).map((themeOption) => {
                                        const Icon = themeIcons[themeOption];
                                        return (
                                            <motion.button
                                                key={themeOption}
                                                onClick={() => setTheme(themeOption)}
                                                className={`flex flex-col items-center space-y-1 p-3 rounded-lg border transition-colors ${
                                                    theme === themeOption
                                                        ? 'bg-indigo-100 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400'
                                                        : 'bg-white/30 dark:bg-slate-800/30 border-white/20 dark:border-slate-700/50 text-slate-700 dark:text-slate-300'
                                                }`}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                disabled={isTransitioning}
                                            >
                                                <Icon className="w-5 h-5" />
                                                <span className="text-xs capitalize">{themeOption}</span>
                                            </motion.button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Mobile Preferences */}
                            {user && (
                                <motion.button
                                    onClick={() => {
                                        setIsPreferencesOpen(true);
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className="w-full flex items-center space-x-2 px-4 py-3 mt-4 text-slate-700 dark:text-slate-300 bg-white/30 dark:bg-slate-800/30 rounded-lg"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <Settings className="w-4 h-4" />
                                    <span>Preferences</span>
                                </motion.button>
                            )}

                            {/* Mobile Sign Out */}
                            {user && (
                                <motion.button
                                    onClick={logout}
                                    className="w-full flex items-center space-x-2 px-4 py-3 mt-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Sign Out</span>
                                </motion.button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            
            {/* User Preferences Modal */}
            <UserPreferencesModal
                isOpen={isPreferencesOpen}
                onClose={() => setIsPreferencesOpen(false)}
            />
        </motion.header>
    );
};
