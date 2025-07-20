import { GoogleGenAI } from "@google/genai";
import { Transaction, TransactionType } from '../types';

// Get API key with better browser compatibility
const getApiKey = () => {
    // In browser environment, check import.meta.env
    if (typeof import.meta !== 'undefined' && import.meta.env) {
        return import.meta.env.VITE_GEMINI_API_KEY;
    }
    
    // Fallback for different environments
    if (typeof process !== 'undefined' && process.env) {
        return process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
    }
    
    return undefined;
};

const apiKey = getApiKey();

if (!apiKey) {
    console.warn("VITE_GEMINI_API_KEY environment variable not set. AI features will be disabled.");
    console.log("Available env:", typeof import.meta !== 'undefined' ? import.meta.env : 'import.meta not available');
}

// Initialize AI client only when needed and with proper error handling
let ai: GoogleGenAI | null = null;

const getAI = (): GoogleGenAI | null => {
    if (!apiKey) return null;
    
    try {
        // Use the new GoogleGenAI client initialization
        return new GoogleGenAI({ apiKey });
    } catch (error) {
        console.error("Failed to initialize GoogleGenAI:", error);
        return null;
    }
};

// Enhanced response types for structured AI advice
export interface BudgetAnalysis {
    summary: {
        totalIncome: number;
        totalExpenses: number;
        netBalance: number;
        savingsRate: number;
        status: 'healthy' | 'warning' | 'critical';
    };
    insights: {
        topSpendingCategories: Array<{ category: string; amount: number; percentage: number }>;
        spendingTrends: string[];
        positiveHabits: string[];
        concerningPatterns: string[];
    };
    recommendations: {
        immediate: string[];
        shortTerm: string[];
        longTerm: string[];
    };
    studentSpecific: {
        academicPeriodAdvice: string;
        campusResourceSuggestions: string[];
        budgetingTips: string[];
    };
}

export interface AIServiceError {
    type: 'api_key_missing' | 'network_error' | 'parsing_error' | 'rate_limit' | 'unknown';
    message: string;
    fallbackAdvice?: string;
}

class EnhancedAIService {
    private readonly model = "gemini-1.5-flash";
    private readonly maxRetries = 3;
    private readonly retryDelay = 1000;

    private async delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    private categorizeTransactions(transactions: Transaction[]): Record<string, { amount: number; count: number }> {
        return transactions.reduce((acc, transaction) => {
            if (transaction.type === TransactionType.EXPENSE) {
                const category = transaction.category || 'Other';
                if (!acc[category]) {
                    acc[category] = { amount: 0, count: 0 };
                }
                acc[category].amount += transaction.amount;
                acc[category].count += 1;
            }
            return acc;
        }, {} as Record<string, { amount: number; count: number }>);
    }

    private calculateSavingsRate(income: number, expenses: number): number {
        if (income === 0) return 0;
        return ((income - expenses) / income) * 100;
    }

    private determineFinancialStatus(savingsRate: number, netBalance: number): 'healthy' | 'warning' | 'critical' {
        if (netBalance < 0) return 'critical';
        if (savingsRate < 10) return 'warning';
        return 'healthy';
    }

    private generateStructuredPrompt(
        transactions: Transaction[],
        income: number,
        expenses: number,
        categorizedExpenses: Record<string, { amount: number; count: number }>
    ): string {
        const savingsRate = this.calculateSavingsRate(income, expenses);
        const netBalance = income - expenses;
        const status = this.determineFinancialStatus(savingsRate, netBalance);

        const recentTransactions = transactions
            .slice(-10)
            .map(t => `${t.type}: $${t.amount.toFixed(2)} - ${t.description} (${t.category || 'N/A'})`)
            .join('\n');

        const categoryBreakdown = Object.entries(categorizedExpenses)
            .sort(([, a], [, b]) => b.amount - a.amount)
            .map(([category, data]) => `${category}: $${data.amount.toFixed(2)} (${data.count} transactions)`)
            .join('\n');

        return `You are an expert financial advisor specializing in student budgeting. Analyze the following data and provide structured, actionable advice.

FINANCIAL OVERVIEW:
- Total Income: $${income.toFixed(2)}
- Total Expenses: $${expenses.toFixed(2)}
- Net Balance: $${netBalance.toFixed(2)}
- Savings Rate: ${savingsRate.toFixed(1)}%
- Current Status: ${status}

SPENDING BY CATEGORY:
${categoryBreakdown}

RECENT TRANSACTIONS:
${recentTransactions}

Please provide a comprehensive analysis in the following JSON structure:
{
  "insights": {
    "spendingTrends": ["trend1", "trend2"],
    "positiveHabits": ["habit1", "habit2"],
    "concerningPatterns": ["pattern1", "pattern2"]
  },
  "recommendations": {
    "immediate": ["action1", "action2"],
    "shortTerm": ["goal1", "goal2"],
    "longTerm": ["strategy1", "strategy2"]
  },
  "studentSpecific": {
    "academicPeriodAdvice": "advice based on typical student financial cycles",
    "campusResourceSuggestions": ["resource1", "resource2"],
    "budgetingTips": ["tip1", "tip2", "tip3"]
  }
}

Focus on:
- Student-specific challenges (textbooks, meal plans, social expenses)
- Campus resources and money-saving opportunities
- Building healthy financial habits for academic success
- Practical, actionable advice that fits a student lifestyle
- Encouraging tone while being realistic about financial constraints`;
    }

    private parseAIResponse(response: string): Partial<BudgetAnalysis> {
        try {
            // Try to extract JSON from the response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }

            // Fallback: parse structured text response
            return this.parseTextResponse(response);
        } catch (error) {
            console.warn('Failed to parse AI response as JSON, using fallback parsing');
            return this.parseTextResponse(response);
        }
    }

    private parseTextResponse(response: string): Partial<BudgetAnalysis> {
        // Fallback parsing for non-JSON responses

        return {
            insights: {
                topSpendingCategories: [], // Empty array as fallback when parsing text
                spendingTrends: this.extractBulletPoints(response, 'trend'),
                positiveHabits: this.extractBulletPoints(response, 'positive'),
                concerningPatterns: this.extractBulletPoints(response, 'concern')
            },
            recommendations: {
                immediate: this.extractBulletPoints(response, 'immediate'),
                shortTerm: this.extractBulletPoints(response, 'short'),
                longTerm: this.extractBulletPoints(response, 'long')
            },
            studentSpecific: {
                academicPeriodAdvice: this.extractAdvice(response),
                campusResourceSuggestions: this.extractBulletPoints(response, 'campus'),
                budgetingTips: this.extractBulletPoints(response, 'tip')
            }
        };
    }

    private extractBulletPoints(text: string, keyword: string): string[] {
        const lines = text.split('\n');
        const relevantLines = lines.filter(line =>
            line.includes('•') || line.includes('-') || line.includes('*')
        );

        return relevantLines
            .filter(line => line.toLowerCase().includes(keyword))
            .map(line => line.replace(/^[\s\-\*\•]+/, '').trim())
            .filter(line => line.length > 0)
            .slice(0, 3); // Limit to 3 items
    }

    private extractAdvice(text: string): string {
        const sentences = text.split(/[.!?]+/);
        const adviceSentence = sentences.find(s =>
            s.toLowerCase().includes('academic') ||
            s.toLowerCase().includes('semester') ||
            s.toLowerCase().includes('student')
        );

        return adviceSentence?.trim() || "Focus on building consistent budgeting habits throughout your academic journey.";
    }

    private generateFallbackAdvice(income: number, expenses: number): BudgetAnalysis {
        const netBalance = income - expenses;
        const savingsRate = this.calculateSavingsRate(income, expenses);
        const status = this.determineFinancialStatus(savingsRate, netBalance);

        return {
            summary: {
                totalIncome: income,
                totalExpenses: expenses,
                netBalance,
                savingsRate,
                status
            },
            insights: {
                topSpendingCategories: [],
                spendingTrends: ["Unable to analyze trends - AI service unavailable"],
                positiveHabits: netBalance > 0 ? ["Maintaining positive balance"] : [],
                concerningPatterns: netBalance < 0 ? ["Spending exceeds income"] : []
            },
            recommendations: {
                immediate: status === 'critical'
                    ? ["Review and reduce unnecessary expenses", "Look for additional income sources"]
                    : ["Continue tracking all transactions", "Set aside emergency funds"],
                shortTerm: ["Create a monthly budget plan", "Identify areas for cost reduction"],
                longTerm: ["Build an emergency fund", "Develop sustainable spending habits"]
            },
            studentSpecific: {
                academicPeriodAdvice: "Plan for seasonal expenses like textbooks and supplies at the start of each semester.",
                campusResourceSuggestions: [
                    "Visit your campus financial aid office",
                    "Look into student discounts and meal plan options",
                    "Consider work-study programs"
                ],
                budgetingTips: [
                    "Use the 50/30/20 rule adapted for students",
                    "Take advantage of free campus activities",
                    "Buy used textbooks or rent when possible"
                ]
            }
        };
    }

    async getEnhancedBudgetAnalysis(
        transactions: Transaction[],
        income: number,
        expenses: number
    ): Promise<BudgetAnalysis | AIServiceError> {
        // Check if API key is available
        const currentAI = getAI();
        if (!currentAI || !apiKey) {
            console.log("API Key status:", apiKey ? "Found" : "Missing");
            console.log("Environment check:", {
                hasImportMeta: typeof import.meta !== 'undefined',
                hasEnv: typeof import.meta !== 'undefined' && import.meta.env,
                viteKey: typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY ? 'FOUND' : 'NOT_FOUND'
            });
            return {
                type: 'api_key_missing',
                message: 'AI service is not configured. Please set the VITE_GEMINI_API_KEY environment variable.',
                fallbackAdvice: 'Basic analysis available without AI features.'
            };
        }

        const categorizedExpenses = this.categorizeTransactions(transactions);
        const prompt = this.generateStructuredPrompt(transactions, income, expenses, categorizedExpenses);

        // Retry logic for API calls
        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                const result = await currentAI.models.generateContent({
                    model: this.model,
                    contents: prompt,
                });
                const text = result.text;

                if (!text) {
                    throw new Error('Empty response from AI service');
                }

                const parsedResponse = this.parseAIResponse(text);

                // Build complete analysis
                const analysis: BudgetAnalysis = {
                    summary: {
                        totalIncome: income,
                        totalExpenses: expenses,
                        netBalance: income - expenses,
                        savingsRate: this.calculateSavingsRate(income, expenses),
                        status: this.determineFinancialStatus(this.calculateSavingsRate(income, expenses), income - expenses)
                    },
                    insights: {
                        topSpendingCategories: Object.entries(categorizedExpenses)
                            .sort(([, a], [, b]) => b.amount - a.amount)
                            .slice(0, 5)
                            .map(([category, data]) => ({
                                category,
                                amount: data.amount,
                                percentage: expenses > 0 ? (data.amount / expenses) * 100 : 0
                            })),
                        spendingTrends: parsedResponse.insights?.spendingTrends || [],
                        positiveHabits: parsedResponse.insights?.positiveHabits || [],
                        concerningPatterns: parsedResponse.insights?.concerningPatterns || []
                    },
                    recommendations: {
                        immediate: parsedResponse.recommendations?.immediate || [],
                        shortTerm: parsedResponse.recommendations?.shortTerm || [],
                        longTerm: parsedResponse.recommendations?.longTerm || []
                    },
                    studentSpecific: {
                        academicPeriodAdvice: parsedResponse.studentSpecific?.academicPeriodAdvice || "",
                        campusResourceSuggestions: parsedResponse.studentSpecific?.campusResourceSuggestions || [],
                        budgetingTips: parsedResponse.studentSpecific?.budgetingTips || []
                    }
                };

                return analysis;

            } catch (error: any) {
                console.error(`AI service attempt ${attempt} failed:`, error);

                if (attempt === this.maxRetries) {
                    // Determine error type
                    let errorType: AIServiceError['type'] = 'unknown';
                    if (error.message?.includes('rate limit') || error.status === 429) {
                        errorType = 'rate_limit';
                    } else if (error.message?.includes('network') || !navigator.onLine) {
                        errorType = 'network_error';
                    } else if (error.message?.includes('parse')) {
                        errorType = 'parsing_error';
                    }

                    return {
                        type: errorType,
                        message: `AI service failed after ${this.maxRetries} attempts: ${error.message}`,
                        fallbackAdvice: 'Using basic financial analysis instead of AI insights.'
                    };
                }

                // Wait before retrying
                await this.delay(this.retryDelay * attempt);
            }
        }

        // This should never be reached, but TypeScript requires it
        return this.generateFallbackAdvice(income, expenses);
    }

    // Quick advice for specific scenarios
    async getQuickAdvice(scenario: 'overspending' | 'saving_goal' | 'emergency_fund' | 'textbook_budget'): Promise<string> {
        const quickAdviceMap = {
            overspending: "Try the 24-hour rule: wait a day before making non-essential purchases. Track every expense for a week to identify spending triggers.",
            saving_goal: "Start with the 1% rule: save just 1% of your income this week, then gradually increase. Even $5/week adds up to $260/year!",
            emergency_fund: "Aim for $500 as your first emergency fund milestone. Set aside loose change and small bills in a separate account.",
            textbook_budget: "Check your library first, then consider renting, buying used, or sharing with classmates. Digital versions are often cheaper too."
        };

        return quickAdviceMap[scenario];
    }
}

// Export singleton instance
export const enhancedAIService = new EnhancedAIService();

// Export the original function for backward compatibility
export const getBudgetingAdvice = async (transactions: Transaction[], income: number, expenses: number): Promise<string> => {
    const result = await enhancedAIService.getEnhancedBudgetAnalysis(transactions, income, expenses);

    if ('type' in result) {
        // It's an error, return fallback message
        return result.fallbackAdvice || result.message;
    }

    // Convert structured response to markdown string for backward compatibility
    const { insights, recommendations, studentSpecific } = result;

    return `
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
};