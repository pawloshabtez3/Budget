import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { Transaction, TransactionType } from '../types';
import { enhancedAIService } from '../services/enhancedAIService';
import { useAuth } from './AuthContext';
import { db } from '../firebase/config';
import { collection, addDoc, getDocs, doc, deleteDoc, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';

interface FinanceContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
  deleteTransaction: (id: string) => void;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  aiAdvice: string;
  isGeneratingAdvice: boolean;
  fetchAIAdvice: () => void;
  loading: boolean;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider = ({ children }: { children: ReactNode }): React.ReactElement => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [balance, setBalance] = useState(0);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const transactionsCol = collection(db, 'users', user.uid, 'transactions');
    const q = query(transactionsCol, orderBy('date', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newTransactions = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            date: (data.date as Timestamp).toDate().toISOString(),
        } as Transaction
      });
      setTransactions(newTransactions);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching transactions: ", error);
        toast.error("Could not fetch transactions.");
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);

    setTotalIncome(income);
    setTotalExpenses(expenses);
    setBalance(income - expenses);
  }, [transactions]);

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'date'>) => {
    if (!user) return;
    try {
      const transactionsCol = collection(db, 'users', user.uid, 'transactions');
      await addDoc(transactionsCol, {
          ...transaction,
          date: new Date(),
      });
      
      // Enhanced success messages with motivational content
      const motivationalMessages = {
        [TransactionType.INCOME]: [
          "💰 Income added! You're building your financial future!",
          "🎉 Great job tracking your earnings! Every dollar counts!",
          "✨ Income recorded! You're on the path to financial success!",
          "🚀 Another income entry! Your financial discipline is paying off!",
        ],
        [TransactionType.EXPENSE]: [
          "📝 Expense tracked! Awareness is the first step to control!",
          "👍 Good job logging that expense! You're staying accountable!",
          "🎯 Expense recorded! You're building great financial habits!",
          "💪 Another expense tracked! Your financial awareness is growing!",
        ]
      };
      
      const messages = motivationalMessages[transaction.type];
      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      
      // Check for streak continuation
      const today = new Date().toDateString();
      const hasTransactionToday = transactions.some(t => 
        new Date(t.date).toDateString() === today
      );
      
      if (!hasTransactionToday) {
        toast.success(`🔥 Daily streak continued! ${randomMessage}`, {
          duration: 4000,
          style: {
            background: '#10b981',
            color: 'white',
          },
        });
      } else {
        toast.success(randomMessage, {
          duration: 3000,
        });
      }
      
    } catch(error) {
        console.error("Error adding transaction: ", error);
        toast.error("Failed to add transaction.");
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return;
    try {
        const docRef = doc(db, 'users', user.uid, 'transactions', id);
        await deleteDoc(docRef);
        toast.success("Transaction deleted.");
    } catch(error) {
        console.error("Error deleting transaction: ", error);
        toast.error("Failed to delete transaction.");
    }
  };

  const fetchAIAdvice = useCallback(async () => {
    if (transactions.length === 0) {
        toast.error("Please add some transactions before getting advice.");
        return;
    }
    setIsGeneratingAdvice(true);
    setAiAdvice('');
    
    const result = await enhancedAIService.getEnhancedBudgetAnalysis(transactions, totalIncome, totalExpenses);
    
    if ('type' in result) {
      // It's an error, use fallback
      setAiAdvice(result.fallbackAdvice || result.message);
    } else {
      // Convert structured response to markdown for display
      const { insights, recommendations, studentSpecific } = result;
      const markdownAdvice = `
## Financial Analysis

### Key Insights
${insights.spendingTrends.map(trend => `• ${trend}`).join('\n')}

### Positive Habits
${insights.positiveHabits.map(habit => `• ${habit}`).join('\n')}

### Areas for Improvement
${insights.concerningPatterns.map(pattern => `• ${pattern}`).join('\n')}

## Recommendations

### Immediate Actions
${recommendations.immediate.map(action => `• ${action}`).join('\n')}

### Short-term Goals
${recommendations.shortTerm.map(goal => `• ${goal}`).join('\n')}

### Long-term Strategy
${recommendations.longTerm.map(strategy => `• ${strategy}`).join('\n')}

## Student-Specific Advice

${studentSpecific.academicPeriodAdvice}

### Campus Resources
${studentSpecific.campusResourceSuggestions.map(resource => `• ${resource}`).join('\n')}

### Budgeting Tips
${studentSpecific.budgetingTips.map(tip => `• ${tip}`).join('\n')}
      `.trim();
      setAiAdvice(markdownAdvice);
    }
    
    setIsGeneratingAdvice(false);
  }, [transactions, totalIncome, totalExpenses]);

  const value = {
    transactions,
    addTransaction,
    deleteTransaction,
    totalIncome,
    totalExpenses,
    balance,
    aiAdvice,
    isGeneratingAdvice,
    fetchAIAdvice,
    loading,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export const useFinance = (): FinanceContextType => {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};