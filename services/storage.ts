import AsyncStorage from '@react-native-async-storage/async-storage';
import { PartnerProfile, QuickNote, WishlistItem, Reminder, CompletedChallenge, SpecialDate } from '../types';

const KEYS = {
  PROFILE: '@profile',
  NOTES: '@notes',
  WISHLIST: '@wishlist',
  REMINDERS: '@reminders',
  ONBOARDING_COMPLETE: '@onboarding_complete',
  COMPLETED_CHALLENGES: '@completed_challenges',
  SPECIAL_DATES: '@special_dates',
};

export const storage = {
  // Profile
  async saveProfile(profile: PartnerProfile): Promise<void> {
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  },
  async getProfile(): Promise<PartnerProfile | null> {
    const data = await AsyncStorage.getItem(KEYS.PROFILE);
    return data ? JSON.parse(data) : null;
  },

  // Notes
  async saveNotes(notes: QuickNote[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
  },
  async getNotes(): Promise<QuickNote[]> {
    const data = await AsyncStorage.getItem(KEYS.NOTES);
    return data ? JSON.parse(data) : [];
  },

  // Wishlist
  async saveWishlist(items: WishlistItem[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.WISHLIST, JSON.stringify(items));
  },
  async getWishlist(): Promise<WishlistItem[]> {
    const data = await AsyncStorage.getItem(KEYS.WISHLIST);
    return data ? JSON.parse(data) : [];
  },

  // Reminders
  async saveReminders(reminders: Reminder[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.REMINDERS, JSON.stringify(reminders));
  },
  async getReminders(): Promise<Reminder[]> {
    const data = await AsyncStorage.getItem(KEYS.REMINDERS);
    return data ? JSON.parse(data) : [];
  },

  // Onboarding
  async setOnboardingComplete(complete: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, JSON.stringify(complete));
  },
  async isOnboardingComplete(): Promise<boolean> {
    const data = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
    return data ? JSON.parse(data) : false;
  },

  // Completed Challenges
  async saveCompletedChallenge(challenge: CompletedChallenge): Promise<void> {
    const current = await this.getCompletedChallenges();
    const updated = [challenge, ...current];
    await AsyncStorage.setItem(KEYS.COMPLETED_CHALLENGES, JSON.stringify(updated));
  },
  async getCompletedChallenges(): Promise<CompletedChallenge[]> {
    const data = await AsyncStorage.getItem(KEYS.COMPLETED_CHALLENGES);
    return data ? JSON.parse(data) : [];
  },

  // Special Dates (Calendar)
  async saveSpecialDates(dates: SpecialDate[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.SPECIAL_DATES, JSON.stringify(dates));
  },
  async getSpecialDates(): Promise<SpecialDate[]> {
    const data = await AsyncStorage.getItem(KEYS.SPECIAL_DATES);
    return data ? JSON.parse(data) : [];
  },
  async addSpecialDate(date: SpecialDate): Promise<void> {
    const current = await this.getSpecialDates();
    await this.saveSpecialDates([...current, date]);
  },

  // Clear all
  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  }
};
