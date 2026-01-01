import { motion, AnimatePresence } from 'framer-motion';
import { parseISO } from 'date-fns';
import { useDayFlowStore } from '../store/useDayFlowStore';
import { formatDateForDisplay } from '../utils/calendarUtils';
import { JournalSection } from './sections/JournalSection';
import { CompletedTasksSection } from './sections/CompletedTasksSection';
import { TomorrowPlansSection } from './sections/TomorrowPlansSection';
import { RemindersSection } from './sections/RemindersSection';

export function DayDetailModal() {
  const selectedDate = useDayFlowStore((state) => state.selectedDate);
  const setSelectedDate = useDayFlowStore((state) => state.setSelectedDate);
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);
  const markDayComplete = useDayFlowStore((state) => state.markDayComplete);

  if (!selectedDate) return null;

  const entry = getDayEntry(selectedDate);
  const date = parseISO(selectedDate);
  const isComplete = entry?.isComplete || false;

  const handleClose = () => {
    setSelectedDate(null);
  };

  const handleMarkComplete = () => {
    markDayComplete(selectedDate);
  };

  return (
    <AnimatePresence>
      {selectedDate && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-30 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-modal max-h-[90vh] overflow-hidden md:inset-auto md:top-1/2 md:left-1/2 md:rounded-2xl md:w-full md:max-w-2xl md:-translate-x-1/2 md:-translate-y-1/2"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-day-empty-border px-6 py-4 flex items-center justify-between">
              <button
                onClick={handleClose}
                className="p-1 hover:bg-day-empty-border rounded-lg transition-colors"
                aria-label="Close"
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

              <h2 className="text-xl font-display font-semibold text-text-primary">
                {formatDateForDisplay(date)}
              </h2>

              <div className="w-6" /> {/* Spacer for centering */}
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-140px)] px-6 py-6 space-y-6">
              <JournalSection date={selectedDate} />
              <CompletedTasksSection date={selectedDate} />
              <TomorrowPlansSection date={selectedDate} />
              <RemindersSection date={selectedDate} />
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-day-empty-border px-6 py-4">
              <button
                onClick={handleMarkComplete}
                className={`w-full py-3 px-6 rounded-lg font-medium transition-all ${
                  isComplete
                    ? 'bg-day-empty-border text-text-secondary hover:bg-day-empty-border/80'
                    : 'bg-action-primary text-white hover:bg-action-hover'
                }`}
              >
                {isComplete ? '✓ Day Completed' : 'Mark Day Complete'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
