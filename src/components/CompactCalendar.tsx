import { useState, useEffect, useCallback } from 'react';
import { format, addDays, subDays, addWeeks, subWeeks } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { CompactDayCell } from './CompactDayCell';
import { ExpandedDayPanel } from './ExpandedDayPanel';
import { useDayFlowStore } from '../store/useDayFlowStore';
import { getCalendarDays, getMonthName, getNextMonth, getPreviousMonth } from '../utils/calendarUtils';

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CompactCalendar() {
  const currentMonth = useDayFlowStore((state) => state.currentMonth);
  const setCurrentMonth = useDayFlowStore((state) => state.setCurrentMonth);
  const selectedDate = useDayFlowStore((state) => state.selectedDate);
  const setSelectedDate = useDayFlowStore((state) => state.setSelectedDate);
  const getDayState = useDayFlowStore((state) => state.getDayState);
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);

  const [isPanelExpanded, setIsPanelExpanded] = useState(false);

  const hasReminder = (date: string) => {
    const entry = getDayEntry(date);
    return entry ? entry.reminders.length > 0 : false;
  };

  const calendarDays = getCalendarDays(currentMonth, getDayState, hasReminder);

  const handlePreviousMonth = () => {
    setCurrentMonth(getPreviousMonth(currentMonth));
  };

  const handleNextMonth = () => {
    setCurrentMonth(getNextMonth(currentMonth));
  };

  const handleDayClick = (date: Date) => {
    const dateString = format(date, 'yyyy-MM-dd');
    if (selectedDate === dateString) {
      // Toggle panel if clicking the same date
      setIsPanelExpanded(!isPanelExpanded);
    } else {
      setSelectedDate(dateString);
      setIsPanelExpanded(true);
    }
  };

  // Keyboard Navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!selectedDate) {
        // If no date selected, select today
        const today = format(new Date(), 'yyyy-MM-dd');
        setSelectedDate(today);
        setIsPanelExpanded(true);
        return;
      }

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
        case 'Enter':
        case ' ':
          e.preventDefault();
          setIsPanelExpanded(!isPanelExpanded);
          return;
        case 'Escape':
          e.preventDefault();
          if (isPanelExpanded) {
            setIsPanelExpanded(false);
          } else {
            setSelectedDate(null);
          }
          return;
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
    [selectedDate, isPanelExpanded, currentMonth, setSelectedDate, setCurrentMonth]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="flex gap-6 max-w-7xl mx-auto px-4 py-6">
      {/* Calendar Section */}
      <div className={`transition-all duration-300 ${isPanelExpanded ? 'w-2/3' : 'w-full'}`}>
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handlePreviousMonth}
            className="p-2 hover:bg-day-empty-border rounded-lg transition-colors"
            aria-label="Previous month"
          >
            <svg className="w-6 h-6 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <motion.h2
            key={getMonthName(currentMonth)}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-display font-semibold text-text-primary"
          >
            {getMonthName(currentMonth)}
          </motion.h2>

          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-day-empty-border rounded-lg transition-colors"
            aria-label="Next month"
          >
            <svg className="w-6 h-6 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Keyboard Hints */}
        <div className="mb-4 text-xs text-text-secondary text-center space-x-4">
          <span>Arrow keys: Navigate</span>
          <span>Enter/Space: Expand/Collapse</span>
          <span>Esc: Close</span>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-2 mb-3">
          {WEEKDAY_LABELS.map((day) => (
            <div key={day} className="text-center text-sm font-medium text-text-secondary py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <motion.div className="grid grid-cols-7 gap-2" layout>
          <AnimatePresence mode="popLayout">
            {calendarDays.map((day, index) => {
              const dateString = format(day.date, 'yyyy-MM-dd');
              const isSelected = selectedDate === dateString;

              return (
                <motion.div
                  key={`${dateString}-${index}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.01 }}
                >
                  <CompactDayCell day={day} isSelected={isSelected} onClick={() => handleDayClick(day.date)} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap gap-4 text-xs text-text-secondary justify-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
            <span>Has Note</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-reminder-dot rounded-full"></div>
            <span>Has Reminder</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-day-complete rounded"></div>
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 gradient-partial rounded"></div>
            <span>Partial</span>
          </div>
        </div>
      </div>

      {/* Expandable Day Details Panel */}
      <AnimatePresence>
        {isPanelExpanded && selectedDate && (
          <motion.div
            className="w-1/3 min-w-[400px]"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '33.333%', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <ExpandedDayPanel
              date={selectedDate}
              onClose={() => setIsPanelExpanded(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
