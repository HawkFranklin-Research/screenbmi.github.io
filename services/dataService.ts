import { BmiAnalysis, HistoryItem } from '../types';

const HISTORY_KEY = 'visionbmi_history';

export const dataService = {
  saveAnalysis: (userId: string, analysis: BmiAnalysis): void => {
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}');
    const userHistory = history[userId] || [];

    const newItem: HistoryItem = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      analysis
    };

    // Add to beginning of array
    userHistory.unshift(newItem);
    
    history[userId] = userHistory;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  },

  getHistory: (userId: string): HistoryItem[] => {
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}');
    return history[userId] || [];
  },

  clearHistory: (userId: string): void => {
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}');
    delete history[userId];
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }
};