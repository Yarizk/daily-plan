/**
 * DayFlow Type Definitions
 * Data models for the calendar journaling app
 */

export interface Task {
  id: string;
  text: string;
  isComplete: boolean;
  createdAt: string;
  completedAt?: string; // Timestamp when task was marked complete
}

export interface Reminder {
  id: string;
  time: string; // HH:mm format
  text: string;
  isAllDay: boolean;
}

export interface TomorrowPlan {
  id: string;
  text: string;
  isComplete: boolean;
  completedAt?: string; // Timestamp when plan was marked complete
}

export interface DayEntry {
  date: string; // YYYY-MM-DD format
  journalEntry: string;
  completedTasks: Task[];
  tomorrowPlans: TomorrowPlan[];
  reminders: Reminder[];
  completedRoutineIds: string[]; // IDs of routines that were completed on this day
  isComplete: boolean;
  completionPercentage: number;
}

export interface GeneralToDo {
  id: string;
  text: string;
  dueDate?: string; // YYYY-MM-DD format (optional)
  isComplete: boolean;
  createdAt: string;
  completedAt?: string; // Timestamp when todo was marked complete
}

export interface Routine {
  id: string;
  text: string;
  daysOfWeek: number[]; // 0=Sunday, 1=Monday, ..., 6=Saturday
  isActive: boolean;
  createdAt: string;
}

export type DayState = 'empty' | 'partial' | 'complete' | 'planned';

export interface CalendarDay {
  date: Date;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  state: DayState;
  hasReminder: boolean;
  entry?: DayEntry;
}
