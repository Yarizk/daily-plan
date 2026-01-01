import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { useDayFlowStore } from '../../store/useDayFlowStore';

export function GeneralToDosTab() {
  const generalToDos = useDayFlowStore((state) => state.generalToDos);
  const addGeneralToDo = useDayFlowStore((state) => state.addGeneralToDo);
  const toggleGeneralToDo = useDayFlowStore((state) => state.toggleGeneralToDo);
  const deleteGeneralToDo = useDayFlowStore((state) => state.deleteGeneralToDo);

  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoDueDate, setNewTodoDueDate] = useState('');

  const handleAddTodo = () => {
    if (newTodoText.trim()) {
      addGeneralToDo(newTodoText.trim(), newTodoDueDate || undefined);
      setNewTodoText('');
      setNewTodoDueDate('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTodo();
    }
  };

  const activeTodos = generalToDos.filter((todo) => !todo.isComplete);
  const completedTodos = generalToDos.filter((todo) => todo.isComplete);

  return (
    <div className="h-full flex flex-col">
      {/* Add New Todo */}
      <div className="px-4 py-3 border-b border-gray-200 bg-white">
        <input
          type="text"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Add new to-do..."
          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-action-primary mb-2"
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={newTodoDueDate}
            onChange={(e) => setNewTodoDueDate(e.target.value)}
            className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-action-primary"
          />
          <button
            onClick={handleAddTodo}
            disabled={!newTodoText.trim()}
            className="px-3 py-1 text-xs bg-action-primary text-white rounded hover:bg-action-hover disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </div>

      {/* Todo List */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {/* Active Todos */}
        {activeTodos.length > 0 && (
          <div className="mb-3">
            <div className="text-xs font-semibold text-gray-500 mb-1.5 px-2">
              Active ({activeTodos.length})
            </div>
            <div className="space-y-1.5">
              {activeTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="group flex items-start gap-2 p-2 hover:bg-gray-50 rounded"
                >
                  <input
                    type="checkbox"
                    checked={false}
                    onChange={() => toggleGeneralToDo(todo.id)}
                    className="mt-0.5 w-4 h-4 text-action-primary rounded border-gray-300 focus:ring-action-primary flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 break-words">{todo.text}</p>
                    {todo.dueDate && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Due: {format(parseISO(todo.dueDate), 'MMM d')}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteGeneralToDo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completed Todos */}
        {completedTodos.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-gray-500 mb-1.5 px-2">
              Completed ({completedTodos.length})
            </div>
            <div className="space-y-1.5">
              {completedTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="group flex items-start gap-2 p-2 hover:bg-gray-50 rounded opacity-60"
                >
                  <input
                    type="checkbox"
                    checked={true}
                    onChange={() => toggleGeneralToDo(todo.id)}
                    className="mt-0.5 w-4 h-4 text-action-primary rounded border-gray-300 focus:ring-action-primary flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-600 line-through break-words">{todo.text}</p>
                    {todo.completedAt && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        ✓ {format(parseISO(todo.completedAt), 'MMM d, yyyy h:mm a')}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteGeneralToDo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTodos.length === 0 && completedTodos.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">
            No to-dos yet
          </div>
        )}
      </div>
    </div>
  );
}
