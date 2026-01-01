import { motion } from 'framer-motion';
import type { CalendarDay } from '../types';
import { format } from 'date-fns';

interface DayCellProps {
  day: CalendarDay;
  onClick: () => void;
}

export function DayCell({ day, onClick }: DayCellProps) {
  const getDayClassName = () => {
    const baseClasses = 'relative flex flex-col items-center justify-center aspect-square rounded-lg cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-soft';

    let stateClasses = '';

    switch (day.state) {
      case 'complete':
        stateClasses = 'bg-day-complete text-white';
        break;
      case 'partial':
        stateClasses = 'gradient-partial text-text-primary';
        break;
      case 'planned':
        stateClasses = 'bg-day-planned text-text-primary';
        break;
      default:
        stateClasses = 'bg-day-empty border border-day-empty-border text-text-primary';
    }

    if (!day.isCurrentMonth) {
      stateClasses += ' opacity-40';
    }

    if (day.isToday) {
      stateClasses += ' ring-2 ring-action-primary ring-offset-2';
    }

    return `${baseClasses} ${stateClasses}`;
  };

  return (
    <motion.div
      className={getDayClassName()}
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      layout
    >
      <span className="text-base font-medium tabular-nums">
        {day.dayNumber}
      </span>

      {day.hasReminder && (
        <motion.div
          className="absolute top-1 right-1 w-2 h-2 bg-reminder-dot rounded-full"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        />
      )}

      {day.state === 'complete' && (
        <motion.div
          className="absolute bottom-1 text-xs"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          ✓
        </motion.div>
      )}
    </motion.div>
  );
}
