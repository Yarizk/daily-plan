import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDayFlowStore } from '../../store/useDayFlowStore';

interface CompletedTasksSectionProps {
  date: string;
}

export function CompletedTasksSection({ date }: CompletedTasksSectionProps) {
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);
  const addCompletedTask = useDayFlowStore((state) => state.addCompletedTask);
  const toggleCompletedTask = useDayFlowStore((state) => state.toggleCompletedTask);
  const deleteCompletedTask = useDayFlowStore((state) => state.deleteCompletedTask);

  const entry = getDayEntry(date);
  const tasks = entry?.completedTasks || [];

  const [newTaskText, setNewTaskText] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      addCompletedTask(date, newTaskText.trim());
      setNewTaskText('');
      setIsAdding(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTask();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
      setNewTaskText('');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-lg">📋</span>
        <h3 className="text-lg font-semibold text-text-primary">Tasks Completed</h3>
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-3 p-3 bg-day-empty rounded-lg group"
            >
              <button
                onClick={() => toggleCompletedTask(date, task.id)}
                className="flex-shrink-0"
              >
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                    task.isComplete
                      ? 'bg-action-primary border-action-primary'
                      : 'border-day-empty-border'
                  }`}
                >
                  {task.isComplete && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
              </button>

              <span
                className={`flex-1 ${
                  task.isComplete ? 'line-through text-text-secondary' : 'text-text-primary'
                }`}
              >
                {task.text}
              </span>

              <button
                onClick={() => deleteCompletedTask(date, task.id)}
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
            className="flex gap-2"
          >
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              onKeyDown={handleKeyPress}
              onBlur={() => {
                if (!newTaskText.trim()) {
                  setIsAdding(false);
                }
              }}
              placeholder="What did you complete?"
              className="flex-1 px-3 py-2 border border-day-empty-border rounded-lg focus:outline-none focus:ring-2 focus:ring-action-primary"
              autoFocus
            />
            <button
              onClick={handleAddTask}
              className="px-4 py-2 bg-action-primary text-white rounded-lg hover:bg-action-hover transition-colors"
            >
              Add
            </button>
          </motion.div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full px-3 py-2 text-left text-text-secondary hover:text-action-primary hover:bg-day-empty rounded-lg transition-colors flex items-center gap-2"
          >
            <span className="text-xl">+</span>
            <span>Add completed task</span>
          </button>
        )}
      </div>
    </div>
  );
}
