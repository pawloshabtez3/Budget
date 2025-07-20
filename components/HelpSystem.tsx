import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HelpCircle, 
  Search, 
  X, 
  ChevronRight, 
  BookOpen, 
  Lightbulb, 
  Target,
  DollarSign,
  BarChart3,
  Settings,
  Sparkles
} from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';
import { Card } from './Card';
import { cn } from '../utils/styling';

interface HelpArticle {
  id: string;
  title: string;
  content: string;
  category: 'getting-started' | 'transactions' | 'budgeting' | 'ai-advice' | 'settings';
  tags: string[];
  icon: React.ReactNode;
}

const HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'getting-started',
    title: 'Getting Started with Budget Tracker',
    content: `Welcome to your AI-powered budget tracker! Here's how to get started:

1. **Add Your First Transaction**: Click the "Add Transaction" button to record your income or expenses
2. **Set Up Categories**: Organize your expenses by categories like Food, Transport, Housing, etc.
3. **Get AI Advice**: Click "Get Smart Advice" to receive personalized financial insights
4. **Track Your Progress**: Monitor your spending patterns with interactive charts
5. **Set Goals**: Use the gamification features to stay motivated

Your dashboard shows your total income, expenses, and current balance at a glance.`,
    category: 'getting-started',
    tags: ['beginner', 'setup', 'first-time', 'dashboard'],
    icon: <BookOpen className="w-5 h-5" />
  },
  {
    id: 'adding-transactions',
    title: 'How to Add Transactions',
    content: `Adding transactions is simple and helps you track your financial activity:

**To add a transaction:**
1. Fill in the description (e.g., "Coffee at Starbucks")
2. Enter the amount
3. Select transaction type (Income or Expense)
4. For expenses, choose a category
5. Click "Add Transaction"

**Tips:**
- Use descriptive names for better tracking
- Categories help you understand spending patterns
- Income transactions don't need categories
- You can edit or delete transactions later`,
    category: 'transactions',
    tags: ['transactions', 'income', 'expenses', 'categories'],
    icon: <DollarSign className="w-5 h-5" />
  },
  {
    id: 'understanding-categories',
    title: 'Understanding Expense Categories',
    content: `Categories help you organize and analyze your spending:

**Available Categories:**
- **Food**: Groceries, restaurants, snacks
- **Transport**: Gas, public transit, rideshares
- **Housing**: Rent, utilities, maintenance
- **Utilities**: Electricity, water, internet
- **Entertainment**: Movies, games, subscriptions
- **Health**: Medical, pharmacy, fitness
- **Education**: Books, courses, supplies
- **Other**: Miscellaneous expenses

**Why categorize?**
- See where your money goes
- Get better AI advice
- Set category-specific budgets
- Track spending trends`,
    category: 'transactions',
    tags: ['categories', 'expenses', 'organization', 'budgeting'],
    icon: <Target className="w-5 h-5" />
  },
  {
    id: 'ai-advice-guide',
    title: 'Getting the Most from AI Advice',
    content: `Your AI financial advisor provides personalized insights based on your spending data:

**How it works:**
1. The AI analyzes your transaction history
2. It identifies spending patterns and trends
3. Provides actionable recommendations
4. Suggests budget optimizations

**Tips for better advice:**
- Add transactions regularly
- Use descriptive transaction names
- Categorize expenses accurately
- Set your monthly income in preferences

**Types of advice you'll receive:**
- Spending pattern analysis
- Budget recommendations
- Savings opportunities
- Goal-setting suggestions`,
    category: 'ai-advice',
    tags: ['ai', 'advice', 'insights', 'recommendations', 'patterns'],
    icon: <Sparkles className="w-5 h-5" />
  },
  {
    id: 'reading-charts',
    title: 'Understanding Your Financial Charts',
    content: `Visual charts help you understand your financial data at a glance:

**Budget Chart:**
- Shows spending by category
- Hover for detailed amounts
- Colors indicate different categories

**Balance Trends:**
- Line chart showing balance over time
- Green indicates positive balance
- Red shows deficit periods

**Spending Analysis:**
- Donut chart for category breakdown
- Bar charts for monthly comparisons
- Interactive tooltips with details

**Tips:**
- Charts update automatically with new transactions
- Click legend items to hide/show categories
- Use date filters to view specific periods`,
    category: 'budgeting',
    tags: ['charts', 'visualization', 'analysis', 'trends'],
    icon: <BarChart3 className="w-5 h-5" />
  },
  {
    id: 'gamification-features',
    title: 'Achievements and Progress Tracking',
    content: `Stay motivated with gamification features:

**Achievements:**
- Earn badges for financial milestones
- Track your progress toward goals
- Celebrate savings achievements
- Build healthy financial habits

**Streaks:**
- Daily transaction logging streaks
- Consistency rewards
- Milestone celebrations

**Progress Indicators:**
- Visual progress rings
- Goal completion tracking
- Savings target visualization

**Tips:**
- Log transactions daily to maintain streaks
- Set realistic savings goals
- Check your progress regularly
- Celebrate small wins!`,
    category: 'getting-started',
    tags: ['gamification', 'achievements', 'streaks', 'motivation', 'goals'],
    icon: <Target className="w-5 h-5" />
  },
  {
    id: 'preferences-settings',
    title: 'Customizing Your Experience',
    content: `Personalize your budget tracker through preferences:

**Profile Settings:**
- Update your name and information
- Set monthly income for better advice
- Configure budget goals by category

**Theme Options:**
- Light, dark, or system theme
- Automatic theme switching
- Accessibility options

**Notification Preferences:**
- Budget alerts
- Achievement notifications
- Spending reminders

**Data Management:**
- Export your transaction data
- Backup and restore options
- Privacy settings`,
    category: 'settings',
    tags: ['preferences', 'settings', 'customization', 'theme', 'notifications'],
    icon: <Settings className="w-5 h-5" />
  }
];

interface HelpSystemProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export const HelpSystem: React.FC<HelpSystemProps> = ({
  isOpen,
  onClose,
  initialQuery = ''
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);
  const [filteredArticles, setFilteredArticles] = useState<HelpArticle[]>(HELP_ARTICLES);

  // Filter articles based on search query and category
  useEffect(() => {
    let filtered = HELP_ARTICLES;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(query) ||
        article.content.toLowerCase().includes(query) ||
        article.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(article => article.category === selectedCategory);
    }

    setFilteredArticles(filtered);
  }, [searchQuery, selectedCategory]);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery(initialQuery);
      setSelectedCategory(null);
      setSelectedArticle(null);
    }
  }, [isOpen, initialQuery]);

  const categories = [
    { id: 'getting-started', label: 'Getting Started', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'transactions', label: 'Transactions', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'budgeting', label: 'Budgeting', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'ai-advice', label: 'AI Advice', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-800 rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg">
              <HelpCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Help Center
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Find answers and learn how to use your budget tracker
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-2"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Sidebar */}
          <div className="w-80 border-r border-slate-200 dark:border-slate-700 p-6 overflow-y-auto">
            {/* Search */}
            <div className="mb-6">
              <Input
                placeholder="Search help articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>

            {/* Categories */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Categories
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={cn(
                    'w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors',
                    selectedCategory === null
                      ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  )}
                >
                  <span>All Articles</span>
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      'w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors',
                      selectedCategory === category.id
                        ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                    )}
                  >
                    {category.icon}
                    <span>{category.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Articles List */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Articles ({filteredArticles.length})
              </h3>
              <div className="space-y-2">
                {filteredArticles.map((article) => (
                  <button
                    key={article.id}
                    onClick={() => setSelectedArticle(article)}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors',
                      selectedArticle?.id === article.id
                        ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      {article.icon}
                      <div>
                        <p className="font-medium text-sm">{article.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                          {article.category.replace('-', ' ')}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedArticle ? (
              <motion.div
                key={selectedArticle.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center space-x-3 mb-6">
                  {selectedArticle.icon}
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                      {selectedArticle.title}
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 capitalize">
                      {selectedArticle.category.replace('-', ' ')}
                    </p>
                  </div>
                </div>

                <div className="prose prose-slate dark:prose-invert max-w-none">
                  {selectedArticle.content.split('\n\n').map((paragraph, index) => {
                    if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                      return (
                        <h3 key={index} className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-6 mb-3">
                          {paragraph.slice(2, -2)}
                        </h3>
                      );
                    }
                    
                    if (paragraph.includes('**')) {
                      const parts = paragraph.split(/(\*\*.*?\*\*)/g);
                      return (
                        <p key={index} className="mb-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                          {parts.map((part, i) =>
                            part.startsWith('**') && part.endsWith('**') ? (
                              <strong key={i} className="font-semibold text-slate-900 dark:text-white">
                                {part.slice(2, -2)}
                              </strong>
                            ) : (
                              part
                            )
                          )}
                        </p>
                      );
                    }

                    return (
                      <p key={index} className="mb-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  })}
                </div>

                {/* Tags */}
                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                    Related Topics
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedArticle.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-slate-700 dark:to-slate-600 rounded-full flex items-center justify-center mb-4">
                  <Lightbulb className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  Select an article to get started
                </h3>
                <p className="text-slate-600 dark:text-slate-400 max-w-md">
                  Choose from the articles on the left to learn more about using your budget tracker effectively.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};