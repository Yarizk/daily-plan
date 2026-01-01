import { motion } from 'framer-motion';
import { parseISO } from 'date-fns';
import { useDayFlowStore } from '../store/useDayFlowStore';
import { formatDateForDisplay } from '../utils/calendarUtils';
import { JournalSection } from './sections/JournalSection';
import { CompletedTasksSection } from './sections/CompletedTasksSection';
import { TomorrowPlansSection } from './sections/TomorrowPlansSection';
import { RemindersSection } from './sections/RemindersSection';

interface ExpandedDayPanelProps {
  date: string;
  onClose: () => void;
}

export function ExpandedDayPanel({ date, onClose }: ExpandedDayPanelProps) {
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);
  const markDayComplete = useDayFlowStore((state) => state.markDayComplete);

  const entry = getDayEntry(date);
  const dateObj = parseISO(date);
  const isComplete = entry?.isComplete || false;

  const handleMarkComplete = () => {
    markDayComplete(date);
  };

  return (
    <motion.div
      className="h-full bg-white rounded-2xl shadow-modal overflow-hidden flex flex-col sticky top-6"
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 50, opacity: 0 }}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-action-primary to-action-hover text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-semibold">
            {formatDateForDisplay(dateObj)}
          </h2>
          {entry && (
            <p className="text-sm opacity-90 mt-1">
              {entry.completionPercentage}% complete
            </p>
          )}
        </div>

        <button
          onClick={onClose}
          className="p-1 hover:bg-white/20 rounded-lg transition-colors"
          aria-label="Collapse panel"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        <JournalSection date={date} />
        <CompletedTasksSection date={date} />
        <TomorrowPlansSection date={date} />
        <RemindersSection date={date} />
      </div>

      {/* Footer - Mark Complete Button */}
      <div className="border-t border-day-empty-border px-6 py-4 bg-gray-50">
        <button
          onClick={handleMarkComplete}
          className={`w-full py-3 px-6 rounded-lg font-medium transition-all transform hover:scale-105 ${
            isComplete
              ? 'bg-day-complete text-white hover:bg-day-complete/90'
              : 'bg-action-primary text-white hover:bg-action-hover'
          }`}
        >
          {isComplete ? '✓ Day Completed' : 'Mark Day Complete'}
        </button>
      </div>
    </motion.div>
  );
}
