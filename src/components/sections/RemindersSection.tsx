import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDayFlowStore } from '../../store/useDayFlowStore';

interface RemindersSectionProps {
  date: string;
}

export function RemindersSection({ date }: RemindersSectionProps) {
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);
  const addReminder = useDayFlowStore((state) => state.addReminder);
  const deleteReminder = useDayFlowStore((state) => state.deleteReminder);

  const entry = getDayEntry(date);
  const reminders = entry?.reminders || [];

  const [isAdding, setIsAdding] = useState(false);
  const [newReminderText, setNewReminderText] = useState('');
  const [newReminderTime, setNewReminderTime] = useState('09:00');
  const [isAllDay, setIsAllDay] = useState(false);

  const handleAddReminder = () => {
    if (newReminderText.trim()) {
      addReminder(date, isAllDay ? '' : newReminderTime, newReminderText.trim(), isAllDay);
      setNewReminderText('');
      setNewReminderTime('09:00');
      setIsAllDay(false);
      setIsAdding(false);
    }
  };

  const formatTime = (time: string) => {
    if (!time) return 'All day';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-lg">⏰</span>
        <h3 className="text-lg font-semibold text-text-primary">Reminders</h3>
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {reminders.map((reminder) => (
            <motion.div
              key={reminder.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-3 p-3 bg-day-empty rounded-lg group"
            >
              <div className="flex-shrink-0 w-2 h-2 bg-reminder-dot rounded-full" />

              <div className="flex-1">
                <p className="text-text-primary">{reminder.text}</p>
                <p className="text-sm text-text-secondary">
                  {formatTime(reminder.time)}
                </p>
              </div>

              <button
                onClick={() => deleteReminder(date, reminder.id)}
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-text-secondary hover:text-reminder-dot transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {isAdding ? (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3 p-3 bg-day-empty rounded-lg"
          >
            <input
              type="text"
              value={newReminderText}
              onChange={(e) => setNewReminderText(e.target.value)}
              placeholder="What should we remind you about?"
              className="w-full px-3 py-2 border border-day-empty-border rounded-lg focus:outline-none focus:ring-2 focus:ring-action-primary"
              autoFocus
            />

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 flex-1">
                <input
                  type="checkbox"
                  checked={isAllDay}
                  onChange={(e) => setIsAllDay(e.target.checked)}
                  className="w-4 h-4 text-action-primary rounded focus:ring-action-primary"
                />
                <span className="text-sm text-text-secondary">All day</span>
              </label>

              {!isAllDay && (
                <input
                  type="time"
                  value={newReminderTime}
                  onChange={(e) => setNewReminderTime(e.target.value)}
                  className="px-3 py-2 border border-day-empty-border rounded-lg focus:outline-none focus:ring-2 focus:ring-action-primary"
                />
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleAddReminder}
                className="flex-1 px-4 py-2 bg-action-primary text-white rounded-lg hover:bg-action-hover transition-colors"
              >
                Add Reminder
              </button>
              <button
                onClick={() => {
                  setIsAdding(false);
                  setNewReminderText('');
                  setIsAllDay(false);
                }}
                className="px-4 py-2 bg-day-empty-border text-text-secondary rounded-lg hover:bg-day-empty transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full px-3 py-2 text-left text-text-secondary hover:text-action-primary hover:bg-day-empty rounded-lg transition-colors flex items-center gap-2"
          >
            <span className="text-xl">+</span>
            <span>Add reminder</span>
          </button>
        )}
      </div>
    </div>
  );
}
