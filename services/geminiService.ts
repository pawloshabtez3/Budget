import { GoogleGenAI } from "@google/genai";
import { Transaction } from '../types';

// Try multiple ways to get the API key
const getApiKey = () => {
    // Debug: Log all available environment variables
    console.log("Environment variable debug:", {
        vite_env: import.meta.env.VITE_GEMINI_API_KEY ? 'SET' : 'NOT_SET',
        process_gemini: typeof process !== 'undefined' && process.env?.GEMINI_API_KEY ? 'SET' : 'NOT_SET',
        process_vite: typeof process !== 'undefined' && process.env?.VITE_GEMINI_API_KEY ? 'SET' : 'NOT_SET',
        vite_env_value: import.meta.env.VITE_GEMINI_API_KEY ? `${import.meta.env.VITE_GEMINI_API_KEY.substring(0, 10)}...` : 'NONE'
    });

    // First try Vite environment variable
    if (import.meta.env.VITE_GEMINI_API_KEY) {
        console.log("✅ Found API key via import.meta.env.VITE_GEMINI_API_KEY");
        return import.meta.env.VITE_GEMINI_API_KEY;
    }

    // Then try process.env (defined in vite.config.ts)
    if (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
        console.log("✅ Found API key via process.env.GEMINI_API_KEY");
        return process.env.GEMINI_API_KEY;
    }

    if (typeof process !== 'undefined' && process.env?.VITE_GEMINI_API_KEY) {
        console.log("✅ Found API key via process.env.VITE_GEMINI_API_KEY");
        return process.env.VITE_GEMINI_API_KEY;
    }

    console.error("❌ No API key found in any location");
    return null;
};

const apiKey = getApiKey();

if (!apiKey) {
    console.warn("Gemini API key not found. Checked VITE_GEMINI_API_KEY and GEMINI_API_KEY. AI features will be disabled.");
    console.log("Available env vars:", {
        vite_key: import.meta.env.VITE_GEMINI_API_KEY ? 'SET' : 'NOT_SET',
        process_key: typeof process !== 'undefined' && process.env?.GEMINI_API_KEY ? 'SET' : 'NOT_SET'
    });
}

// Only instantiate GoogleGenAI when we actually need it and have an API key
const getAI = () => {
    const currentApiKey = getApiKey();
    if (!currentApiKey) {
        console.error("No API key available for Gemini AI");
        return null;
    }

    try {
        return new GoogleGenAI(currentApiKey);
    } catch (error) {
        console.error("Failed to initialize GoogleGenAI:", error);
        return null;
    }
};

export const getBudgetingAdvice = async (transactions: Transaction[], income: number, expenses: number): Promise<string> => {
    // FORCE ALERT TO ENSURE THIS FUNCTION IS BEING CALLED
    alert("getBudgetingAdvice function called!");
    
    console.log("� getBrudgetingAdvice called - starting debug");
    console.log("Raw import.meta.env:", import.meta.env);
    console.log("VITE_GEMINI_API_KEY directly:", import.meta.env.VITE_GEMINI_API_KEY);

    // Force debug logging every time this function is called
    console.log("🔍 Environment check:", {
        vite_env_available: typeof import.meta.env !== 'undefined',
        vite_gemini_key: import.meta.env.VITE_GEMINI_API_KEY ? 'FOUND' : 'NOT_FOUND',
        vite_gemini_key_length: import.meta.env.VITE_GEMINI_API_KEY ? import.meta.env.VITE_GEMINI_API_KEY.length : 0,
        vite_gemini_key_preview: import.meta.env.VITE_GEMINI_API_KEY ? import.meta.env.VITE_GEMINI_API_KEY.substring(0, 15) + '...' : 'NONE',
        process_available: typeof process !== 'undefined',
        all_vite_env_keys: Object.keys(import.meta.env).filter(key => key.includes('GEMINI'))
    });

    const ai = getAI();
    const currentApiKey = getApiKey();

    console.log("🔑 API Key check result:", {
        currentApiKey: currentApiKey ? 'FOUND' : 'NOT_FOUND',
        ai_instance: ai ? 'CREATED' : 'NULL'
    });

    if (!currentApiKey || !ai) {
        console.error("❌ API key or AI instance not available");
        return "API key not configured. Please set the VITE_GEMINI_API_KEY environment variable to use AI features.";
    }

    const transactionsSummary = transactions.map(t => `${t.type} of ${t.amount} for ${t.description} (${t.category || 'N/A'}) on ${t.date}`).join('\n');

    const prompt = `
    You are a friendly and expert financial advisor for students.
    Analyze the following financial data and provide actionable, personalized budgeting advice.
    The advice should be concise, easy to understand, and presented in markdown format.
    Focus on identifying spending patterns, suggesting savings opportunities, and giving encouragement.

    Financial Summary:
    - Total Income: $${income.toFixed(2)}
    - Total Expenses: $${expenses.toFixed(2)}
    - Net Balance: $${(income - expenses).toFixed(2)}

    Recent Transactions:
    ${transactionsSummary}

    Based on this data, provide your analysis and recommendations. Use bullet points for clarity.
    `;

    try {
        // Use the correct API structure based on official @google/genai documentation
        const result = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: prompt,
        });

        // Use the text accessor directly on the response
        const text = result.text;

        return text || "Sorry, I couldn't generate budgeting advice at the moment. Please try again later.";
    } catch (error) {
        console.error("Error fetching budgeting advice from Gemini API:", error);
        if (error instanceof Error) {
            console.error("Error details:", error.message);
        }
        return "Sorry, I couldn't fetch budgeting advice at the moment. Please try again later.";
    }
};
