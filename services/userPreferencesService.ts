import { doc, getDoc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { OnboardingData } from '../components/OnboardingModal';

export interface UserPreferences extends OnboardingData {
  hasCompletedOnboarding: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const userPreferencesService = {
  async getUserPreferences(userId: string): Promise<UserPreferences | null> {
    try {
      const docRef = doc(db, 'users', userId, 'preferences', 'data');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as UserPreferences;
      }

      return null;
    } catch (error) {
      console.error('Error fetching user preferences:', error);
      return null;
    }
  },

  async saveUserPreferences(userId: string, onboardingData: OnboardingData): Promise<void> {
    try {
      const docRef = doc(db, 'users', userId, 'preferences', 'data');
      const now = Timestamp.now();

      const preferences = {
        ...onboardingData,
        hasCompletedOnboarding: true,
        createdAt: now,
        updatedAt: now,
      };

      await setDoc(docRef, preferences);
    } catch (error) {
      console.error('Error saving user preferences:', error);
      throw error;
    }
  },

  async updateUserPreferences(userId: string, updates: Partial<OnboardingData>): Promise<void> {
    try {
      const docRef = doc(db, 'users', userId, 'preferences', 'data');
      await updateDoc(docRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error updating user preferences:', error);
      throw error;
    }
  },

  async hasCompletedOnboarding(userId: string): Promise<boolean> {
    const preferences = await this.getUserPreferences(userId);
    return preferences?.hasCompletedOnboarding || false;
  }
};