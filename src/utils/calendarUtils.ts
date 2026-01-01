import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
} from 'date-fns';
import type { CalendarDay, DayState } from '../types';

export function getCalendarDays(
  currentMonth: Date,
  getDayState: (date: string) => DayState,
  hasReminder: (date: string) => boolean
): CalendarDay[] {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  return days.map((date) => {
    const dateString = format(date, 'yyyy-MM-dd');
    return {
      date,
      dayNumber: parseInt(format(date, 'd')),
      isCurrentMonth: isSameMonth(date, currentMonth),
      isToday: isToday(date),
      state: getDayState(dateString),
      hasReminder: hasReminder(dateString),
    };
  });
}

export function getMonthName(date: Date): string {
  return format(date, 'MMMM yyyy');
}

export function getNextMonth(date: Date): Date {
  return addMonths(date, 1);
}

export function getPreviousMonth(date: Date): Date {
  return subMonths(date, 1);
}

export function formatDateForDisplay(date: Date): string {
  return format(date, 'EEEE, MMM d, yyyy');
}

export function getTodayDateString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}
