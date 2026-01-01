import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { useDayFlowStore } from '../store/useDayFlowStore';

interface GeneralToDosProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GeneralToDos({ isOpen, onClose }: GeneralToDosProps) {
  const generalToDos = useDayFlowStore((state) => state.generalToDos);
  const addGeneralToDo = useDayFlowStore((state) => state.addGeneralToDo);
  const toggleGeneralToDo = useDayFlowStore((state) => state.toggleGeneralToDo);
  const deleteGeneralToDo = useDayFlowStore((state) => state.deleteGeneralToDo);
  const updateGeneralToDoDueDate = useDayFlowStore((state) => state.updateGeneralToDoDueDate);

  const [isAdding, setIsAdding] = useState(false);
  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoDueDate, setNewTodoDueDate] = useState('');

  const handleAddTodo = () => {
    if (newTodoText.trim()) {
      addGeneralToDo(newTodoText.trim(), newTodoDueDate || undefined);
      setNewTodoText('');
      setNewTodoDueDate('');
      setIsAdding(false);
    }
  };

  const activeTodos = generalToDos.filter((todo) => !todo.isComplete);
  const completedTodos = generalToDos.filter((todo) => todo.isComplete);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-30 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-modal z-50 overflow-hidden flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Header */}
            <div className="bg-white border-b border-day-empty-border px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-display font-semibold text-text-primary">
                General To-Dos
              </h2>
              <button
                onClick={onClose}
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* Add New Todo */}
              {isAdding ? (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3 p-4 bg-day-empty rounded-lg"
                >
                  <input
                    type="text"
                    value={newTodoText}
                    onChange={(e) => setNewTodoText(e.target.value)}
                    placeholder="What needs to be done?"
                    className="w-full px-3 py-2 border border-day-empty-border rounded-lg focus:outline-none focus:ring-2 focus:ring-action-primary"
                    autoFocus
                  />

                  <div className="space-y-2">
                    <label className="text-sm text-text-secondary">Due Date (Optional)</label>
                    <input
                      type="date"
                      value={newTodoDueDate}
                      onChange={(e) => setNewTodoDueDate(e.target.value)}
                      className="w-full px-3 py-2 border border-day-empty-border rounded-lg focus:outline-none focus:ring-2 focus:ring-action-primary"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleAddTodo}
                      className="flex-1 px-4 py-2 bg-action-primary text-white rounded-lg hover:bg-action-hover transition-colors"
                    >
                      Add To-Do
                    </button>
                    <button
                      onClick={() => {
                        setIsAdding(false);
                        setNewTodoText('');
                        setNewTodoDueDate('');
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
                  className="w-full px-4 py-3 text-left text-action-primary bg-action-primary/10 hover:bg-action-primary/20 rounded-lg transition-colors flex items-center gap-2 font-medium"
                >
                  <span className="text-xl">+</span>
                  <span>Add New To-Do</span>
                </button>
              )}

              {/* Active Todos */}
              {activeTodos.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">
                    Active ({activeTodos.length})
                  </h3>
                  <AnimatePresence>
                    {activeTodos.map((todo) => (
                      <motion.div
                        key={todo.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="p-4 bg-day-empty rounded-lg group"
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleGeneralToDo(todo.id)}
                            className="flex-shrink-0 mt-0.5"
                          >
                            <div className="w-5 h-5 rounded border-2 border-day-empty-border hover:border-action-primary transition-colors" />
                          </button>

                          <div className="flex-1 min-w-0">
                            <p className="text-text-primary break-words">{todo.text}</p>
                            {todo.dueDate && (
                              <p className="text-sm text-text-secondary mt-1">
                                Due: {format(parseISO(todo.dueDate), 'MMM d, yyyy')}
                              </p>
                            )}
                          </div>

                          <button
                            onClick={() => deleteGeneralToDo(todo.id)}
                            className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-text-secondary hover:text-reminder-dot transition-all"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}

              {/* Completed Todos */}
              {completedTodos.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">
                    Completed ({completedTodos.length})
                  </h3>
                  <AnimatePresence>
                    {completedTodos.map((todo) => (
                      <motion.div
                        key={todo.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="p-4 bg-day-empty rounded-lg group opacity-60"
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleGeneralToDo(todo.id)}
                            className="flex-shrink-0 mt-0.5"
                          >
                            <div className="w-5 h-5 rounded border-2 bg-action-primary border-action-primary flex items-center justify-center">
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
                            </div>
                          </button>

                          <div className="flex-1 min-w-0">
                            <p className="text-text-secondary line-through break-words">
                              {todo.text}
                            </p>
                          </div>

                          <button
                            onClick={() => deleteGeneralToDo(todo.id)}
                            className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-text-secondary hover:text-reminder-dot transition-all"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}

              {activeTodos.length === 0 && completedTodos.length === 0 && !isAdding && (
                <div className="text-center py-12">
                  <p className="text-text-secondary">No to-dos yet</p>
                  <p className="text-sm text-text-secondary mt-1">
                    Add your first task to get started
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
