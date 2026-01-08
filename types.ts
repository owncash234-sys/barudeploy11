
export type Category = 'WAJIB' | 'ANTI_DISTRAKSI' | 'MENTAL_DIRI';

export interface ChecklistItem {
  id: string;
  title: string;
  category: Category;
  completedDays: boolean[]; // Array of 7 booleans for Mon-Sun completion status
  activeDays: boolean[];    // Array of 7 booleans indicating if the task is active on that day
  createdAt: number;
}

export interface WeeklyStats {
  wajibScore: number;
  antiDistraksiScore: number;
  mentalDiriScore: number;
  overallScore: number;
}

export const DAYS_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
export const CATEGORY_LABELS: Record<Category, string> = {
  WAJIB: 'Checklist Wajib',
  ANTI_DISTRAKSI: 'Anti Distraksi',
  MENTAL_DIRI: 'Mental & Diri'
};

export const CATEGORY_COLORS: Record<Category, string> = {
  WAJIB: 'indigo',
  ANTI_DISTRAKSI: 'rose',
  MENTAL_DIRI: 'emerald'
};
