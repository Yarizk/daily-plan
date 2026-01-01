import { useDayFlowStore } from '../store/useDayFlowStore';
import { parseISO, differenceInDays, format, isFuture, isToday, startOfDay } from 'date-fns';

export function ReminderBar() {
  const dayEntries = useDayFlowStore((state) => state.dayEntries);
  const setSelectedDate = useDayFlowStore((state) => state.setSelectedDate);

  // Get all reminders from all days
  const allReminders: Array<{
    date: string;
    reminder: any;
    daysUntil: number;
    isPast: boolean;
  }> = [];

  Object.entries(dayEntries).forEach(([date, entry]) => {
    if (entry.reminders && entry.reminders.length > 0) {
      entry.reminders.forEach((reminder) => {
        const dateObj = parseISO(date);
        const today = startOfDay(new Date());
        const reminderDate = startOfDay(dateObj);
        const daysUntil = differenceInDays(reminderDate, today);
        const isPast = daysUntil < 0;

        allReminders.push({
          date,
          reminder,
          daysUntil,
          isPast
        });
      });
    }
  });

  // Sort by date (closest first)
  allReminders.sort((a, b) => a.daysUntil - b.daysUntil);

  // Filter: only next 7 days (today to 7 days from now)
  const upcomingReminders = allReminders.filter(r => !r.isPast && r.daysUntil <= 7);

  if (upcomingReminders.length === 0) {
    return null;
  }

  const getDaysLabel = (daysUntil: number) => {
    if (daysUntil === 0) return 'Today';
    if (daysUntil === 1) return 'Tomorrow';
    if (daysUntil < 0) return `${Math.abs(daysUntil)}d ago`;
    return `in ${daysUntil}d`;
  };

  const formatTime = (time: string) => {
    if (!time) return 'All day';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const handleReminderClick = (date: string) => {
    setSelectedDate(date);
  };

  return (
    <div className="bg-gradient-to-r from-orange-50 to-red-50 border-b border-orange-200">
      <div className="px-4 py-2 overflow-x-auto">
        <div className="flex items-center gap-3 min-w-max">
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-reminder-dot text-lg">🔔</span>
            <span className="text-sm font-semibold text-gray-700">
              Upcoming Reminders ({upcomingReminders.length})
            </span>
          </div>

          <div className="flex gap-2">
            {upcomingReminders.slice(0, 10).map((item, index) => {
              const dateLabel = getDaysLabel(item.daysUntil);
              const isUrgent = item.daysUntil === 0;

              return (
                <button
                  key={`${item.date}-${index}`}
                  onClick={() => handleReminderClick(item.date)}
                  className={`
                    px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105
                    ${isUrgent
                      ? 'bg-reminder-dot text-white shadow-md'
                      : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300'
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    <span className={isUrgent ? 'font-bold' : ''}>
                      {dateLabel}
                    </span>
                    <span className="opacity-60">•</span>
                    <span className="max-w-[200px] truncate">
                      {item.reminder.text}
                    </span>
                    {item.reminder.time && (
                      <>
                        <span className="opacity-60">•</span>
                        <span className="opacity-75">
                          {formatTime(item.reminder.time)}
                        </span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {upcomingReminders.length > 10 && (
            <span className="text-xs text-gray-500 flex-shrink-0">
              +{upcomingReminders.length - 10} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
