import { motion } from 'framer-motion';
import { differenceInDays, parseISO, isToday, isFuture, isPast } from 'date-fns';
import type { CalendarDay } from '../types';
import { useDayFlowStore } from '../store/useDayFlowStore';

interface CompactDayCellProps {
  day: CalendarDay;
  isSelected: boolean;
  onClick: () => void;
}

export function CompactDayCell({ day, isSelected, onClick }: CompactDayCellProps) {
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);
  const dateString = day.date.toISOString().split('T')[0];
  const entry = getDayEntry(dateString);

  const hasNote = entry?.journalEntry && entry.journalEntry.trim().length > 0;
  const taskCount = entry?.completedTasks.length || 0;
  const planCount = entry?.tomorrowPlans.length || 0;
  const reminderCount = entry?.reminders.length || 0;

  // Get next reminder countdown
  const getNextReminder = () => {
    if (!entry?.reminders.length) return null;
    const today = new Date();
    const dayDate = day.date;

    if (isFuture(dayDate)) {
      const daysUntil = differenceInDays(dayDate, today);
      if (daysUntil === 0) return 'Today';
      if (daysUntil === 1) return 'Tomorrow';
      return `${daysUntil}d`;
    }
    return null;
  };

  const reminderCountdown = getNextReminder();

  const getCellBackground = () => {
    if (!day.isCurrentMonth) return 'bg-gray-50';

    switch (day.state) {
      case 'complete':
        return 'bg-day-complete';
      case 'partial':
        return 'gradient-partial';
      case 'planned':
        return 'bg-day-planned';
      default:
        if (hasNote) return 'bg-amber-50';
        return 'bg-white';
    }
  };

  const getTextColor = () => {
    if (!day.isCurrentMonth) return 'text-gray-400';
    if (day.state === 'complete') return 'text-white';
    return 'text-text-primary';
  };

  return (
    <motion.div
      className={`
        relative h-32 rounded-xl cursor-pointer transition-all
        ${getCellBackground()}
        ${isSelected ? 'ring-3 ring-action-primary ring-offset-2 shadow-lg scale-105' : 'hover:scale-102 hover:shadow-md'}
        ${day.isToday ? 'ring-2 ring-reminder-dot' : 'border border-day-empty-border'}
        flex flex-col p-2
      `}
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      layout
    >
      {/* Day Number */}
      <div className="flex items-start justify-between">
        <span className={`text-lg font-semibold tabular-nums ${getTextColor()}`}>
          {day.dayNumber}
        </span>

        {/* Status Indicators */}
        <div className="flex gap-1">
          {hasNote && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-2 h-2 bg-amber-500 rounded-full"
              title="Has journal entry"
            />
          )}
          {reminderCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-2 h-2 bg-reminder-dot rounded-full"
              title={`${reminderCount} reminder(s)`}
            />
          )}
        </div>
      </div>

      {/* Compact Info Display */}
      <div className="flex-1 flex flex-col justify-center gap-1 mt-1 overflow-hidden">
        {/* Note Preview */}
        {hasNote && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-[9px] leading-tight line-clamp-2 ${
              day.state === 'complete' ? 'text-white/90' : 'text-text-secondary'
            }`}
          >
            {entry?.journalEntry}
          </motion.div>
        )}

        {/* Tasks Count */}
        {taskCount > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            className={`text-[10px] flex items-center gap-1 ${
              day.state === 'complete' ? 'text-white/90' : 'text-text-primary'
            }`}
          >
            <span>✓</span>
            <span>{taskCount} task{taskCount > 1 ? 's' : ''}</span>
          </motion.div>
        )}

        {/* Plans Count */}
        {planCount > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 }}
            className={`text-[10px] flex items-center gap-1 ${
              day.state === 'complete' ? 'text-white/90' : 'text-text-primary'
            }`}
          >
            <span>🎯</span>
            <span>{planCount} plan{planCount > 1 ? 's' : ''}</span>
          </motion.div>
        )}

        {/* Reminder Countdown */}
        {reminderCountdown && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
              reminderCountdown === 'Today'
                ? 'bg-reminder-dot text-white'
                : reminderCountdown === 'Tomorrow'
                ? 'bg-orange-400 text-white'
                : 'bg-blue-400 text-white'
            }`}
          >
            ⏰ {reminderCountdown}
          </motion.div>
        )}
      </div>

      {/* Completion Badge */}
      {day.state === 'complete' && (
        <motion.div
          className="absolute bottom-2 right-2 bg-white/20 rounded-full p-1"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        >
          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </motion.div>
      )}
    </motion.div>
  );
}
