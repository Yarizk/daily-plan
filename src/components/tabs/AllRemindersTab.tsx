import { useDayFlowStore } from '../../store/useDayFlowStore';
import { parseISO, format, differenceInDays, isToday, isPast, isFuture } from 'date-fns';

export function AllRemindersTab() {
  const dayEntries = useDayFlowStore((state) => state.dayEntries);
  const setSelectedDate = useDayFlowStore((state) => state.setSelectedDate);
  const deleteReminder = useDayFlowStore((state) => state.deleteReminder);

  // Collect all reminders
  const allReminders: Array<{
    date: string;
    dateObj: Date;
    reminder: any;
    daysUntil: number;
  }> = [];

  Object.entries(dayEntries).forEach(([date, entry]) => {
    if (entry.reminders && entry.reminders.length > 0) {
      entry.reminders.forEach((reminder) => {
        const dateObj = parseISO(date);
        const daysUntil = differenceInDays(dateObj, new Date());
        allReminders.push({
          date,
          dateObj,
          reminder,
          daysUntil
        });
      });
    }
  });

  // Sort by date (closest first)
  allReminders.sort((a, b) => a.daysUntil - b.daysUntil);

  // Group by category
  const today = allReminders.filter(r => isToday(r.dateObj));
  const upcoming = allReminders.filter(r => isFuture(r.dateObj) && !isToday(r.dateObj));
  const past = allReminders.filter(r => isPast(r.dateObj) && !isToday(r.dateObj));

  const formatTime = (time: string) => {
    if (!time) return 'All day';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getDaysLabel = (daysUntil: number) => {
    if (daysUntil === 0) return 'Today';
    if (daysUntil === 1) return 'Tomorrow';
    if (daysUntil === -1) return 'Yesterday';
    if (daysUntil < 0) return `${Math.abs(daysUntil)}d ago`;
    return `in ${daysUntil}d`;
  };

  const handleReminderClick = (date: string) => {
    setSelectedDate(date);
  };

  const handleDelete = (date: string, reminderId: string) => {
    if (confirm('Delete this reminder?')) {
      deleteReminder(date, reminderId);
    }
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-3">
      {allReminders.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          No reminders set
        </div>
      ) : (
        <div className="space-y-4">
          {/* Today */}
          {today.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                Today ({today.length})
              </h3>
              <div className="space-y-2">
                {today.map((item, index) => (
                  <div
                    key={`${item.date}-${index}`}
                    className="group p-3 bg-red-50 border border-red-200 rounded-lg hover:shadow-sm transition-shadow cursor-pointer"
                    onClick={() => handleReminderClick(item.date)}
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-reminder-dot rounded-full mt-1.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{item.reminder.text}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                          <span>{formatTime(item.reminder.time)}</span>
                          <span>•</span>
                          <span>{format(item.dateObj, 'MMM d, yyyy')}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.date, item.reminder.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming */}
          {upcoming.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                Upcoming ({upcoming.length})
              </h3>
              <div className="space-y-2">
                {upcoming.map((item, index) => (
                  <div
                    key={`${item.date}-${index}`}
                    className="group p-3 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow cursor-pointer"
                    onClick={() => handleReminderClick(item.date)}
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{item.reminder.text}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                          <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">
                            {getDaysLabel(item.daysUntil)}
                          </span>
                          <span>{formatTime(item.reminder.time)}</span>
                          <span>•</span>
                          <span>{format(item.dateObj, 'MMM d, yyyy')}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.date, item.reminder.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past */}
          {past.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                Past ({past.length})
              </h3>
              <div className="space-y-2">
                {past.map((item, index) => (
                  <div
                    key={`${item.date}-${index}`}
                    className="group p-3 bg-gray-50 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow cursor-pointer opacity-60"
                    onClick={() => handleReminderClick(item.date)}
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full mt-1.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700">{item.reminder.text}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                          <span>{getDaysLabel(item.daysUntil)}</span>
                          <span>•</span>
                          <span>{format(item.dateObj, 'MMM d, yyyy')}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.date, item.reminder.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
