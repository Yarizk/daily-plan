import { useState, useEffect, useCallback } from 'react';
import { format, addDays, subDays, addWeeks, subWeeks } from 'date-fns';
import { StaticCalendar } from './StaticCalendar';
import { GeneralPanel } from './GeneralPanel';
import { DayDetailsPanel } from './DayDetailsPanel';
import { useDayFlowStore } from '../store/useDayFlowStore';
import { getTodayDateString } from '../utils/calendarUtils';

export function DashboardLayout() {
  const selectedDate = useDayFlowStore((state) => state.selectedDate);
  const setSelectedDate = useDayFlowStore((state) => state.setSelectedDate);
  const currentMonth = useDayFlowStore((state) => state.currentMonth);
  const setCurrentMonth = useDayFlowStore((state) => state.setCurrentMonth);

  // Select today by default
  useEffect(() => {
    if (!selectedDate) {
      setSelectedDate(getTodayDateString());
    }
  }, [selectedDate, setSelectedDate]);

  // Keyboard Navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!selectedDate) return;

      const currentDate = new Date(selectedDate);
      let newDate: Date | null = null;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          newDate = subDays(currentDate, 1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          newDate = addDays(currentDate, 1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          newDate = subWeeks(currentDate, 1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          newDate = addWeeks(currentDate, 1);
          break;
        default:
          return;
      }

      if (newDate) {
        const newDateString = format(newDate, 'yyyy-MM-dd');
        setSelectedDate(newDateString);

        // Update month if navigating to different month
        if (newDate.getMonth() !== currentMonth.getMonth() || newDate.getFullYear() !== currentMonth.getFullYear()) {
          setCurrentMonth(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
        }
      }
    },
    [selectedDate, currentMonth, setSelectedDate, setCurrentMonth]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="h-[calc(100vh-160px)] grid grid-cols-12 gap-4 p-4 max-w-[1920px] mx-auto">
      {/* Left: Calendar (7 columns) */}
      <div className="col-span-7 bg-white rounded-lg shadow-sm border border-day-empty-border p-6">
        <StaticCalendar />
      </div>

      {/* Right: Two stacked panels (5 columns) - Fixed heights */}
      <div className="col-span-5 flex flex-col gap-4" style={{ minHeight: 0 }}>
        {/* Top Right: Selected Day Details - Bigger, fills more space */}
        <div className="flex-none h-[520px] bg-white rounded-lg shadow-sm border border-day-empty-border overflow-hidden">
          <DayDetailsPanel />
        </div>

        {/* Bottom Right: General Panel (To-Dos / Reminders / Routines) - Smaller */}
        <div className="flex-1 bg-white rounded-lg shadow-sm border border-day-empty-border overflow-hidden" style={{ minHeight: 0 }}>
          <GeneralPanel />
        </div>
      </div>
    </div>
  );
}
