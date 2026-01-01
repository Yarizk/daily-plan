import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format, isToday, isFuture, parseISO } from 'date-fns';
import type { DayEntry, GeneralToDo, Task, Reminder, TomorrowPlan, DayState, Routine } from '../types';

interface DayFlowStore {
  // State
  dayEntries: Record<string, DayEntry>;
  generalToDos: GeneralToDo[];
  routines: Routine[];
  selectedDate: string | null;
  currentMonth: Date;

  // Day Entry Actions
  getDayEntry: (date: string) => DayEntry | undefined;
  updateJournalEntry: (date: string, journalEntry: string) => void;
  addCompletedTask: (date: string, text: string) => void;
  toggleCompletedTask: (date: string, taskId: string) => void;
  deleteCompletedTask: (date: string, taskId: string) => void;
  addTomorrowPlan: (date: string, text: string) => void;
  toggleTomorrowPlan: (date: string, planId: string) => void;
  deleteTomorrowPlan: (date: string, planId: string) => void;
  addReminder: (date: string, time: string, text: string, isAllDay: boolean) => void;
  deleteReminder: (date: string, reminderId: string) => void;
  markDayComplete: (date: string) => void;
  getDayState: (date: string) => DayState;
  calculateCompletionPercentage: (date: string) => number;

  // General To-Do Actions
  addGeneralToDo: (text: string, dueDate?: string) => void;
  toggleGeneralToDo: (id: string) => void;
  deleteGeneralToDo: (id: string) => void;
  updateGeneralToDoDueDate: (id: string, dueDate?: string) => void;

  // Routine Actions
  addRoutine: (text: string, daysOfWeek: number[]) => void;
  toggleRoutine: (id: string) => void;
  deleteRoutine: (id: string) => void;
  updateRoutine: (id: string, text: string, daysOfWeek: number[]) => void;
  getRoutinesForDate: (date: string) => Routine[];
  toggleRoutineCompletion: (date: string, routineId: string) => void;
  isRoutineCompletedOnDate: (date: string, routineId: string) => boolean;

  // UI Actions
  setSelectedDate: (date: string | null) => void;
  setCurrentMonth: (month: Date) => void;
}

export const useDayFlowStore = create<DayFlowStore>()(
  persist(
    (set, get) => ({
      // Initial State
      dayEntries: {},
      generalToDos: [],
      routines: [],
      selectedDate: null,
      currentMonth: new Date(),

      // Day Entry Actions
      getDayEntry: (date: string) => {
        return get().dayEntries[date];
      },

      updateJournalEntry: (date: string, journalEntry: string) => {
        set((state) => {
          const entry = state.dayEntries[date] || createEmptyDayEntry(date);
          const updatedEntry = { ...entry, journalEntry };
          updatedEntry.completionPercentage = calculateCompletion(updatedEntry);

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      addCompletedTask: (date: string, text: string) => {
        set((state) => {
          const entry = state.dayEntries[date] || createEmptyDayEntry(date);
          const newTask: Task = {
            id: generateId(),
            text,
            isComplete: false,
            createdAt: new Date().toISOString(),
          };

          const updatedEntry = {
            ...entry,
            completedTasks: [...entry.completedTasks, newTask],
          };
          updatedEntry.completionPercentage = calculateCompletion(updatedEntry);

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      toggleCompletedTask: (date: string, taskId: string) => {
        set((state) => {
          const entry = state.dayEntries[date];
          if (!entry) return state;

          const updatedEntry = {
            ...entry,
            completedTasks: entry.completedTasks.map((task) => {
              if (task.id === taskId) {
                const newIsComplete = !task.isComplete;
                return {
                  ...task,
                  isComplete: newIsComplete,
                  completedAt: newIsComplete ? new Date().toISOString() : undefined,
                };
              }
              return task;
            }),
          };
          updatedEntry.completionPercentage = calculateCompletion(updatedEntry);

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      deleteCompletedTask: (date: string, taskId: string) => {
        set((state) => {
          const entry = state.dayEntries[date];
          if (!entry) return state;

          const updatedEntry = {
            ...entry,
            completedTasks: entry.completedTasks.filter((task) => task.id !== taskId),
          };
          updatedEntry.completionPercentage = calculateCompletion(updatedEntry);

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      addTomorrowPlan: (date: string, text: string) => {
        set((state) => {
          const entry = state.dayEntries[date] || createEmptyDayEntry(date);
          const newPlan: TomorrowPlan = {
            id: generateId(),
            text,
            isComplete: false,
          };

          const updatedEntry = {
            ...entry,
            tomorrowPlans: [...entry.tomorrowPlans, newPlan],
          };
          updatedEntry.completionPercentage = calculateCompletion(updatedEntry);

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      toggleTomorrowPlan: (date: string, planId: string) => {
        set((state) => {
          const entry = state.dayEntries[date];
          if (!entry) return state;

          const updatedEntry = {
            ...entry,
            tomorrowPlans: entry.tomorrowPlans.map((plan) => {
              if (plan.id === planId) {
                const newIsComplete = !plan.isComplete;
                return {
                  ...plan,
                  isComplete: newIsComplete,
                  completedAt: newIsComplete ? new Date().toISOString() : undefined,
                };
              }
              return plan;
            }),
          };

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      deleteTomorrowPlan: (date: string, planId: string) => {
        set((state) => {
          const entry = state.dayEntries[date];
          if (!entry) return state;

          const updatedEntry = {
            ...entry,
            tomorrowPlans: entry.tomorrowPlans.filter((plan) => plan.id !== planId),
          };
          updatedEntry.completionPercentage = calculateCompletion(updatedEntry);

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      addReminder: (date: string, time: string, text: string, isAllDay: boolean) => {
        set((state) => {
          const entry = state.dayEntries[date] || createEmptyDayEntry(date);
          const newReminder: Reminder = {
            id: generateId(),
            time,
            text,
            isAllDay,
          };

          const updatedEntry = {
            ...entry,
            reminders: [...entry.reminders, newReminder],
          };
          updatedEntry.completionPercentage = calculateCompletion(updatedEntry);

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      deleteReminder: (date: string, reminderId: string) => {
        set((state) => {
          const entry = state.dayEntries[date];
          if (!entry) return state;

          const updatedEntry = {
            ...entry,
            reminders: entry.reminders.filter((reminder) => reminder.id !== reminderId),
          };
          updatedEntry.completionPercentage = calculateCompletion(updatedEntry);

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      markDayComplete: (date: string) => {
        set((state) => {
          const entry = state.dayEntries[date];
          if (!entry) return state;

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: { ...entry, isComplete: !entry.isComplete },
            },
          };
        });
      },

      getDayState: (date: string): DayState => {
        const entry = get().dayEntries[date];
        if (!entry) return 'empty';

        const dateObj = parseISO(date);
        const today = isToday(dateObj);
        const future = isFuture(dateObj) && !today;

        // If day is marked complete
        if (entry.isComplete) return 'complete';

        // If future and has content
        if (future && entry.completionPercentage > 0) return 'planned';

        // If has some content but not complete
        if (entry.completionPercentage > 0) return 'partial';

        return 'empty';
      },

      calculateCompletionPercentage: (date: string): number => {
        const entry = get().dayEntries[date];
        if (!entry) return 0;
        return calculateCompletion(entry);
      },

      // General To-Do Actions
      addGeneralToDo: (text: string, dueDate?: string) => {
        set((state) => ({
          generalToDos: [
            ...state.generalToDos,
            {
              id: generateId(),
              text,
              dueDate,
              isComplete: false,
              createdAt: new Date().toISOString(),
            },
          ],
        }));
      },

      toggleGeneralToDo: (id: string) => {
        set((state) => ({
          generalToDos: state.generalToDos.map((todo) => {
            if (todo.id === id) {
              const newIsComplete = !todo.isComplete;
              return {
                ...todo,
                isComplete: newIsComplete,
                completedAt: newIsComplete ? new Date().toISOString() : undefined,
              };
            }
            return todo;
          }),
        }));
      },

      deleteGeneralToDo: (id: string) => {
        set((state) => ({
          generalToDos: state.generalToDos.filter((todo) => todo.id !== id),
        }));
      },

      updateGeneralToDoDueDate: (id: string, dueDate?: string) => {
        set((state) => ({
          generalToDos: state.generalToDos.map((todo) =>
            todo.id === id ? { ...todo, dueDate } : todo
          ),
        }));
      },

      // Routine Actions
      addRoutine: (text: string, daysOfWeek: number[]) => {
        set((state) => ({
          routines: [
            ...state.routines,
            {
              id: generateId(),
              text,
              daysOfWeek,
              isActive: true,
              createdAt: new Date().toISOString(),
            },
          ],
        }));
      },

      toggleRoutine: (id: string) => {
        set((state) => ({
          routines: state.routines.map((routine) =>
            routine.id === id ? { ...routine, isActive: !routine.isActive } : routine
          ),
        }));
      },

      deleteRoutine: (id: string) => {
        set((state) => ({
          routines: state.routines.filter((routine) => routine.id !== id),
        }));
      },

      updateRoutine: (id: string, text: string, daysOfWeek: number[]) => {
        set((state) => ({
          routines: state.routines.map((routine) =>
            routine.id === id ? { ...routine, text, daysOfWeek } : routine
          ),
        }));
      },

      getRoutinesForDate: (date: string): Routine[] => {
        const dateObj = parseISO(date);
        const dayOfWeek = dateObj.getDay(); // 0=Sunday, 6=Saturday

        return get().routines.filter(
          (routine) => routine.isActive && routine.daysOfWeek.includes(dayOfWeek)
        );
      },

      toggleRoutineCompletion: (date: string, routineId: string) => {
        set((state) => {
          const entry = state.dayEntries[date] || createEmptyDayEntry(date);
          const completedIds = entry.completedRoutineIds || [];

          const updatedIds = completedIds.includes(routineId)
            ? completedIds.filter(id => id !== routineId)
            : [...completedIds, routineId];

          const updatedEntry = {
            ...entry,
            completedRoutineIds: updatedIds,
          };

          return {
            dayEntries: {
              ...state.dayEntries,
              [date]: updatedEntry,
            },
          };
        });
      },

      isRoutineCompletedOnDate: (date: string, routineId: string): boolean => {
        const entry = get().dayEntries[date];
        if (!entry || !entry.completedRoutineIds) return false;
        return entry.completedRoutineIds.includes(routineId);
      },

      // UI Actions
      setSelectedDate: (date: string | null) => {
        set({ selectedDate: date });
      },

      setCurrentMonth: (month: Date) => {
        set({ currentMonth: month });
      },
    }),
    {
      name: 'dayflow-storage',
    }
  )
);

// Helper Functions
function createEmptyDayEntry(date: string): DayEntry {
  return {
    date,
    journalEntry: '',
    completedTasks: [],
    tomorrowPlans: [],
    reminders: [],
    completedRoutineIds: [],
    isComplete: false,
    completionPercentage: 0,
  };
}

function calculateCompletion(entry: DayEntry): number {
  let filledSections = 0;
  const totalSections = 4;

  if (entry.journalEntry.trim().length > 0) filledSections++;
  if (entry.completedTasks.length > 0) filledSections++;
  if (entry.tomorrowPlans.length > 0) filledSections++;
  if (entry.reminders.length > 0) filledSections++;

  return Math.round((filledSections / totalSections) * 100);
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
