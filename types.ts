export interface EventPlan {
  title: string;
  description: string;
  guestCount: {
    min: number;
    max: number;
  };
  menuSuggestions: string[];
  playlistTheme: string;
  icebreakers: string[];
  shoppingList: string[];
  schedule: {
    time: string;
    activity: string;
  }[];
  decorTheme: string;
}

export interface SafetyAnalysis {
    overallRiskLevel: 'Low' | 'Medium' | 'High';
    safetyTips: string[];
    positiveReinforcements: string[];
}

export interface ChatMessage {
    role: 'user' | 'model';
    content: string | EventPlan | null; // User content is string, model content is EventPlan, null while streaming
}
