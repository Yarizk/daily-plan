import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { DayCell } from './DayCell';
import { useDayFlowStore } from '../store/useDayFlowStore';
import { getCalendarDays, getMonthName, getNextMonth, getPreviousMonth } from '../utils/calendarUtils';

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Calendar() {
  const currentMonth = useDayFlowStore((state) => state.currentMonth);
  const setCurrentMonth = useDayFlowStore((state) => state.setCurrentMonth);
  const setSelectedDate = useDayFlowStore((state) => state.setSelectedDate);
  const getDayState = useDayFlowStore((state) => state.getDayState);
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);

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
    setSelectedDate(dateString);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={handlePreviousMonth}
          className="p-2 hover:bg-day-empty-border rounded-lg transition-colors"
          aria-label="Previous month"
        >
          <svg
            className="w-6 h-6 text-text-secondary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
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
          <svg
            className="w-6 h-6 text-text-secondary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-2 mb-3">
        {WEEKDAY_LABELS.map((day) => (
          <div
            key={day}
            className="text-center text-sm font-medium text-text-secondary py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <motion.div
        className="grid grid-cols-7 gap-2"
        layout
      >
        <AnimatePresence mode="popLayout">
          {calendarDays.map((day, index) => (
            <motion.div
              key={`${format(day.date, 'yyyy-MM-dd')}-${index}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: index * 0.01 }}
            >
              <DayCell day={day} onClick={() => handleDayClick(day.date)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
