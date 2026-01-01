import { useState } from 'react';
import { useDayFlowStore } from '../../store/useDayFlowStore';

export function RoutinesTab() {
  const routines = useDayFlowStore((state) => state.routines);
  const addRoutine = useDayFlowStore((state) => state.addRoutine);
  const toggleRoutine = useDayFlowStore((state) => state.toggleRoutine);
  const deleteRoutine = useDayFlowStore((state) => state.deleteRoutine);
  const updateRoutine = useDayFlowStore((state) => state.updateRoutine);

  const [newRoutineText, setNewRoutineText] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editDays, setEditDays] = useState<number[]>([]);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handleAddRoutine = () => {
    if (newRoutineText.trim() && selectedDays.length > 0) {
      addRoutine(newRoutineText.trim(), selectedDays);
      setNewRoutineText('');
      setSelectedDays([]);
    }
  };

  const handleToggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleEditToggleDay = (day: number) => {
    setEditDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleStartEdit = (routine: any) => {
    setEditingId(routine.id);
    setEditText(routine.text);
    setEditDays(routine.daysOfWeek);
  };

  const handleSaveEdit = () => {
    if (editingId && editText.trim() && editDays.length > 0) {
      updateRoutine(editingId, editText.trim(), editDays);
      setEditingId(null);
      setEditText('');
      setEditDays([]);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText('');
    setEditDays([]);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>
      <div className="flex-1 overflow-y-auto p-4">
      {/* Add Routine Form */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="text-sm font-medium text-text-primary mb-2">Add New Routine</h3>

        {/* Routine Text Input */}
        <input
          type="text"
          value={newRoutineText}
          onChange={(e) => setNewRoutineText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleAddRoutine();
            }
          }}
          placeholder="e.g., Morning workout, Review notes..."
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-action-primary mb-2"
        />

        {/* Day Selector */}
        <div className="mb-2">
          <p className="text-xs text-gray-600 mb-1">Repeat on:</p>
          <div className="flex gap-1">
            {dayNames.map((day, index) => (
              <button
                key={index}
                onClick={() => handleToggleDay(index)}
                className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors ${
                  selectedDays.includes(index)
                    ? 'bg-action-primary text-white'
                    : 'bg-white text-gray-600 border border-gray-300 hover:border-action-primary'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {/* Add Button */}
        <button
          onClick={handleAddRoutine}
          disabled={!newRoutineText.trim() || selectedDays.length === 0}
          className="w-full px-3 py-2 text-sm font-medium bg-action-primary text-white rounded-lg hover:bg-action-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add Routine
        </button>
      </div>

      {/* Routines List */}
      <div className="space-y-2">
        {routines.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-gray-400">No routines yet</p>
            <p className="text-xs text-gray-400 mt-1">
              Create routines that repeat on specific days
            </p>
          </div>
        ) : (
          routines.map((routine) => (
            <div
              key={routine.id}
              className={`p-3 rounded-lg border transition-colors ${
                routine.isActive
                  ? 'bg-white border-gray-200'
                  : 'bg-gray-50 border-gray-200 opacity-60'
              }`}
            >
              {editingId === routine.id ? (
                // Edit Mode
                <div>
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-action-primary"
                  />
                  <div className="mb-2">
                    <p className="text-xs text-gray-600 mb-1">Repeat on:</p>
                    <div className="flex gap-1">
                      {dayNames.map((day, index) => (
                        <button
                          key={index}
                          onClick={() => handleEditToggleDay(index)}
                          className={`flex-1 py-1 text-xs font-medium rounded transition-colors ${
                            editDays.includes(index)
                              ? 'bg-action-primary text-white'
                              : 'bg-white text-gray-600 border border-gray-300'
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveEdit}
                      className="flex-1 px-2 py-1 text-xs font-medium bg-action-primary text-white rounded hover:bg-action-hover"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="flex-1 px-2 py-1 text-xs font-medium bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm ${
                        routine.isActive ? 'text-text-primary' : 'text-gray-500'
                      }`}
                    >
                      {routine.text}
                    </p>
                    <div className="flex gap-1 mt-1">
                      {routine.daysOfWeek.map((day) => (
                        <span
                          key={day}
                          className="px-1.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded"
                        >
                          {dayNames[day]}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    {/* Toggle Active */}
                    <button
                      onClick={() => toggleRoutine(routine.id)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                      title={routine.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {routine.isActive ? (
                        <svg
                          className="w-4 h-4 text-green-600"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      )}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => handleStartEdit(routine)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                      title="Edit routine"
                    >
                      <svg
                        className="w-4 h-4 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete routine "${routine.text}"?`
                          )
                        ) {
                          deleteRoutine(routine.id);
                        }
                      }}
                      className="p-1 hover:bg-red-50 rounded transition-colors"
                      title="Delete routine"
                    >
                      <svg
                        className="w-4 h-4 text-red-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
      </div>
    </div>
  );
}
