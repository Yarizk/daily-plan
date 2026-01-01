import { format } from 'date-fns';
import { useDayFlowStore } from '../store/useDayFlowStore';
import { getCalendarDays, getMonthName, getNextMonth, getPreviousMonth } from '../utils/calendarUtils';

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function StaticCalendar() {
  const currentMonth = useDayFlowStore((state) => state.currentMonth);
  const setCurrentMonth = useDayFlowStore((state) => state.setCurrentMonth);
  const selectedDate = useDayFlowStore((state) => state.selectedDate);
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
    <div className="flex flex-col h-full">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handlePreviousMonth}
          className="p-2 hover:bg-gray-100 rounded transition-colors"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <h2 className="text-2xl font-display font-semibold text-text-primary">
          {getMonthName(currentMonth)}
        </h2>

        <button
          onClick={handleNextMonth}
          className="p-2 hover:bg-gray-100 rounded transition-colors"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Keyboard Hints */}
      <div className="mb-3 text-[10px] text-gray-500 text-center">
        Use arrow keys to navigate
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAY_LABELS.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-gray-600 py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 flex-1">
        {calendarDays.map((day, index) => {
          const dateString = format(day.date, 'yyyy-MM-dd');
          const isSelected = selectedDate === dateString;
          const entry = getDayEntry(dateString);
          const hasNote = entry?.journalEntry && entry.journalEntry.trim().length > 0;

          // Background color based on state
          let bgColor = 'bg-white';
          let textColor = 'text-gray-900';

          if (!day.isCurrentMonth) {
            bgColor = 'bg-gray-50';
            textColor = 'text-gray-400';
          } else {
            switch (day.state) {
              case 'complete':
                bgColor = 'bg-day-complete';
                textColor = 'text-white';
                break;
              case 'partial':
                bgColor = 'bg-gradient-to-br from-day-partial-from to-day-partial-to';
                break;
              case 'planned':
                bgColor = 'bg-day-planned';
                break;
              default:
                if (hasNote) bgColor = 'bg-amber-50';
            }
          }

          return (
            <button
              key={dateString}
              onClick={() => handleDayClick(day.date)}
              className={`
                relative p-2 rounded border transition-colors
                ${bgColor} ${textColor}
                ${isSelected ? 'border-action-primary border-2 shadow-md' : 'border-gray-200'}
                ${day.isToday ? 'ring-2 ring-reminder-dot' : ''}
                hover:border-action-primary
                min-h-[80px] flex flex-col items-start
              `}
            >
              {/* Day Number */}
              <span className="text-sm font-semibold mb-1">{day.dayNumber}</span>

              {/* Indicators */}
              <div className="flex gap-1 mb-1">
                {hasNote && (
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" title="Has note" />
                )}
                {day.hasReminder && (
                  <div className="w-1.5 h-1.5 bg-reminder-dot rounded-full" title="Has reminder" />
                )}
              </div>

              {/* Mini Info */}
              <div className="text-[9px] leading-tight space-y-0.5 w-full text-left">
                {entry && entry.completedTasks.length > 0 && (
                  <div className={day.state === 'complete' ? 'text-white/90' : 'text-gray-600'}>
                    ✓ {entry.completedTasks.length}
                  </div>
                )}
                {entry && entry.tomorrowPlans.length > 0 && (
                  <div className={day.state === 'complete' ? 'text-white/90' : 'text-gray-600'}>
                    → {entry.tomorrowPlans.length}
                  </div>
                )}
              </div>

              {/* Complete Badge */}
              {day.state === 'complete' && (
                <div className="absolute bottom-1 right-1">
                  <svg className="w-3 h-3 text-white/80" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-gray-600">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
          <span>Note</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-reminder-dot rounded-full"></div>
          <span>Reminder</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-day-complete rounded"></div>
          <span>Complete</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-gradient-to-br from-day-partial-from to-day-partial-to rounded"></div>
          <span>Partial</span>
        </div>
      </div>
    </div>
  );
}
