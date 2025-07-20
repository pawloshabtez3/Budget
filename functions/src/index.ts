import * as functions from "firebase-functions";
import {GoogleGenerativeAI} from "@google/generative-ai";

// Access your Gemini API key as an environment variable
// Set this using `firebase functions:config:set gemini.key="YOUR_GEMINI_API_KEY
const geminiApiKey = functions.config().gemini?.key || "";

const ai = new GoogleGenerativeAI(geminiApiKey);
/*
    The error "Argument of type '{ apiKey: any; }' is not assignable to

    The correct usage is:
    const ai = new GoogleGenerativeAI(geminiApiKey);

    Your code already does this correctly:
    const ai = new GoogleGenerativeAI(geminiApiKey);

    No changes are needed at $PLACEHOLDER$.
*/
type Transaction = {
  type: string;
  amount: number;
  description: string;
  category?: string;
  date: string;
};

type BudgetAdviceRequest = {
  transactions: Transaction[];
  income: number;
  expenses: number;
};

export const getBudgetingAdvice = functions.https.onCall(
  async (
    data: unknown,
    context
  ) => {
    // Check if the user is authenticated
    if (!(context as any).auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "The function must be called while authenticated."
      );
    }

    const {transactions, income, expenses} = data as BudgetAdviceRequest;

    if (!transactions || !income || !expenses) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "The function must be called with transactions, income, and expenses."
      );
    }

    if (!geminiApiKey) {
      throw new functions.https.HttpsError(
        "unavailable",
        "Gemini API key not configured on the server."
      );
    }

    const transactionsSummary = transactions
      .map(
        (t: Transaction) =>
          `${t.type} of ${t.amount} for ${t.description} ` +
          `(${t.category || "N/A"}) on ${t.date}`
      )
      .join("\n");

    const prompt =
      "You are a friendly and expert financial advisor for students.\n" +
      "Analyze the following financial data and provide actionable, " +
      "personalized budgeting advice.\n" +
      "The advice should be concise, easy to understand, and presented in " +
      "markdown format.\n" +
      "Focus on identifying spending patterns, suggesting savings " +
      "opportunities, and giving encouragement.\n\n" +
      "Financial Summary:\n" +
      `- Total Income: $${income.toFixed(2)}\n` +
      `- Total Expenses: $${expenses.toFixed(2)}\n` +
      `- Net Balance: $${(income - expenses).toFixed(2)}\n\n` +
      "Recent Transactions:\n" +
      `${transactionsSummary}\n\n` +
      "Based on this data, provide your analysis and recommendations. " +
      "Use bullet points for clarity.";

    try {
      const model = ai.getGenerativeModel({model: "gemini-pro"});
      // Using gemini-pro for server-side
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      return {advice: text};
    } catch (error) {
      // Error fetching budgeting advice from Gemini API in Cloud Function
      // eslint-disable-next-line no-console
      console.error(
        "Error fetching budgeting advice from Gemini API in Cloud Function:",
        error
      );
      throw new functions.https.HttpsError(
        "internal",
        "Failed to fetch budgeting advice from AI.",
        error
      );
    }
  }
);
