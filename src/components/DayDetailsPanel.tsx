import { useState } from 'react';
import { parseISO, differenceInDays, isFuture, isToday, isYesterday } from 'date-fns';
import { useDayFlowStore } from '../store/useDayFlowStore';
import { formatDateForDisplay } from '../utils/calendarUtils';

export function DayDetailsPanel() {
  const selectedDate = useDayFlowStore((state) => state.selectedDate);
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);
  const updateJournalEntry = useDayFlowStore((state) => state.updateJournalEntry);
  const addCompletedTask = useDayFlowStore((state) => state.addCompletedTask);
  const toggleCompletedTask = useDayFlowStore((state) => state.toggleCompletedTask);
  const deleteCompletedTask = useDayFlowStore((state) => state.deleteCompletedTask);
  const addTomorrowPlan = useDayFlowStore((state) => state.addTomorrowPlan);
  const toggleTomorrowPlan = useDayFlowStore((state) => state.toggleTomorrowPlan);
  const deleteTomorrowPlan = useDayFlowStore((state) => state.deleteTomorrowPlan);
  const addReminder = useDayFlowStore((state) => state.addReminder);
  const deleteReminder = useDayFlowStore((state) => state.deleteReminder);
  const markDayComplete = useDayFlowStore((state) => state.markDayComplete);
  const getRoutinesForDate = useDayFlowStore((state) => state.getRoutinesForDate);
  const toggleRoutineCompletion = useDayFlowStore((state) => state.toggleRoutineCompletion);
  const isRoutineCompletedOnDate = useDayFlowStore((state) => state.isRoutineCompletedOnDate);
  const routines = useDayFlowStore((state) => state.routines);

  const [newTaskText, setNewTaskText] = useState('');
  const [newPlanText, setNewPlanText] = useState('');
  const [newReminderText, setNewReminderText] = useState('');
  const [newReminderTime, setNewReminderTime] = useState('09:00');

  if (!selectedDate) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        Select a date to view details
      </div>
    );
  }

  const entry = getDayEntry(selectedDate);
  const dateObj = parseISO(selectedDate);
  const isComplete = entry?.isComplete || false;

  // Get routines for today
  const routinesForToday = isToday(dateObj) ? getRoutinesForDate(selectedDate) : [];

  // Get completed routines from past days
  const completedRoutineIds = entry?.completedRoutineIds || [];
  const completedRoutinesFromPast = completedRoutineIds
    .map(id => routines.find(r => r.id === id))
    .filter(r => r !== undefined);

  // Combine: show routines for today + completed routines from past
  const allRoutinesToShow = [
    ...routinesForToday,
    ...completedRoutinesFromPast.filter(r => !routinesForToday.find(rt => rt.id === r.id))
  ];

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      addCompletedTask(selectedDate, newTaskText.trim());
      setNewTaskText('');
    }
  };

  const handleAddPlan = () => {
    if (newPlanText.trim()) {
      addTomorrowPlan(selectedDate, newPlanText.trim());
      setNewPlanText('');
    }
  };

  const handleAddReminder = () => {
    if (newReminderText.trim()) {
      addReminder(selectedDate, newReminderTime, newReminderText.trim(), false);
      setNewReminderText('');
      setNewReminderTime('09:00');
    }
  };

  // Calculate days until for reminders
  const getDaysUntil = () => {
    if (!isFuture(dateObj)) return null;
    const days = differenceInDays(dateObj, new Date());
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `${days} days`;
  };

  const daysUntil = getDaysUntil();

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-action-primary to-action-hover text-white">
        <h3 className="font-semibold">{formatDateForDisplay(dateObj)}</h3>
        {entry && (
          <p className="text-xs opacity-90 mt-0.5">{entry.completionPercentage}% complete</p>
        )}
      </div>

      {/* Scrollable Content - Fixed height to prevent layout shift */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4" style={{ minHeight: 0 }}>
        {/* Journal Entry */}
        <div>
          <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
            ✍️ Notes
          </label>
          <textarea
            value={entry?.journalEntry || ''}
            onChange={(e) => updateJournalEntry(selectedDate, e.target.value)}
            placeholder="What happened today?"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-action-primary resize-none"
            rows={3}
          />
        </div>

        {/* Tasks */}
        <div>
          <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
            📋 Tasks
          </label>
          <div className="space-y-1.5 mb-2">
            {/* Routine Tasks (Checkable, persist when completed) */}
            {allRoutinesToShow.map((routine) => {
              const isCompleted = isRoutineCompletedOnDate(selectedDate, routine.id);
              return (
                <div key={`routine-${routine.id}`} className="flex items-start gap-2 p-1.5 bg-blue-50 rounded border border-blue-200">
                  <input
                    type="checkbox"
                    checked={isCompleted}
                    onChange={() => toggleRoutineCompletion(selectedDate, routine.id)}
                    className="mt-0.5 w-4 h-4 text-blue-600 rounded border-blue-300 focus:ring-blue-500 flex-shrink-0"
                  />
                  <span className={`text-sm flex-1 ${isCompleted ? 'line-through text-blue-600' : 'text-blue-900'}`}>
                    {routine.text}
                  </span>
                  <span className="text-xs text-blue-600 flex-shrink-0 bg-blue-100 px-1.5 py-0.5 rounded">
                    Routine
                  </span>
                </div>
              );
            })}

            {/* Regular Tasks */}
            {entry?.completedTasks.map((task) => (
              <div key={task.id} className="group flex items-start gap-2 p-1.5 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={task.isComplete}
                  onChange={() => toggleCompletedTask(selectedDate, task.id)}
                  className="mt-0.5 w-4 h-4 text-action-primary rounded border-gray-300 focus:ring-action-primary flex-shrink-0"
                />
                <span className={`text-sm flex-1 ${task.isComplete ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                  {task.text}
                </span>
                <button
                  onClick={() => deleteCompletedTask(selectedDate, task.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
              placeholder="Add task..."
              className="flex-1 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-action-primary"
            />
            <button
              onClick={handleAddTask}
              className="px-3 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
            >
              +
            </button>
          </div>
        </div>

        {/* Tomorrow's Plans */}
        <div>
          <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
            🎯 Tomorrow's Plans
          </label>
          <div className="space-y-1.5 mb-2">
            {entry?.tomorrowPlans.map((plan) => (
              <div key={plan.id} className="group flex items-start gap-2 p-1.5 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={plan.isComplete}
                  onChange={() => toggleTomorrowPlan(selectedDate, plan.id)}
                  className="mt-0.5 w-4 h-4 text-blue-500 rounded-full border-gray-300 focus:ring-blue-500 flex-shrink-0"
                />
                <span className={`text-sm flex-1 ${plan.isComplete ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                  {plan.text}
                </span>
                <button
                  onClick={() => deleteTomorrowPlan(selectedDate, plan.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newPlanText}
              onChange={(e) => setNewPlanText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddPlan()}
              placeholder="Add plan..."
              className="flex-1 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-action-primary"
            />
            <button
              onClick={handleAddPlan}
              className="px-3 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
            >
              +
            </button>
          </div>
        </div>

        {/* Reminders */}
        <div>
          <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
            ⏰ Reminders {daysUntil && <span className="text-reminder-dot ml-1">({daysUntil})</span>}
          </label>
          <div className="space-y-1.5 mb-2">
            {entry?.reminders.map((reminder) => (
              <div key={reminder.id} className="group flex items-start gap-2 p-1.5 hover:bg-gray-50 rounded bg-orange-50 border border-orange-200">
                <div className="w-1.5 h-1.5 bg-reminder-dot rounded-full mt-1.5 flex-shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">{reminder.text}</p>
                  <p className="text-xs text-gray-500">
                    {reminder.time ? formatTime(reminder.time) : 'All day'}
                  </p>
                </div>
                <button
                  onClick={() => deleteReminder(selectedDate, reminder.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <input
              type="text"
              value={newReminderText}
              onChange={(e) => setNewReminderText(e.target.value)}
              placeholder="Add reminder..."
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-action-primary"
            />
            <div className="flex gap-2">
              <input
                type="time"
                value={newReminderTime}
                onChange={(e) => setNewReminderTime(e.target.value)}
                className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-action-primary"
              />
              <button
                onClick={handleAddReminder}
                className="px-3 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer - Mark Complete */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
        <button
          onClick={() => markDayComplete(selectedDate)}
          className={`w-full py-2 px-4 rounded font-medium text-sm transition-colors ${
            isComplete
              ? 'bg-gray-400 text-white hover:bg-gray-500'
              : 'bg-action-primary text-white hover:bg-action-hover'
          }`}
        >
          {isComplete ? 'Unmark Complete' : 'Mark Day Complete'}
        </button>
      </div>
    </div>
  );
}

function formatTime(time: string): string {
  if (!time) return 'All day';
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}
