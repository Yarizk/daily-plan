import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDayFlowStore } from '../../store/useDayFlowStore';

interface TomorrowPlansSectionProps {
  date: string;
}

export function TomorrowPlansSection({ date }: TomorrowPlansSectionProps) {
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);
  const addTomorrowPlan = useDayFlowStore((state) => state.addTomorrowPlan);
  const toggleTomorrowPlan = useDayFlowStore((state) => state.toggleTomorrowPlan);
  const deleteTomorrowPlan = useDayFlowStore((state) => state.deleteTomorrowPlan);

  const entry = getDayEntry(date);
  const plans = entry?.tomorrowPlans || [];

  const [newPlanText, setNewPlanText] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddPlan = () => {
    if (newPlanText.trim()) {
      addTomorrowPlan(date, newPlanText.trim());
      setNewPlanText('');
      setIsAdding(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddPlan();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
      setNewPlanText('');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-lg">🎯</span>
        <h3 className="text-lg font-semibold text-text-primary">What I'll Do Tomorrow</h3>
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {plans.map((plan) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-3 p-3 bg-day-empty rounded-lg group"
            >
              <button
                onClick={() => toggleTomorrowPlan(date, plan.id)}
                className="flex-shrink-0"
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    plan.isComplete
                      ? 'bg-day-planned border-day-planned'
                      : 'border-day-empty-border'
                  }`}
                >
                  {plan.isComplete && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
              </button>

              <span
                className={`flex-1 ${
                  plan.isComplete ? 'line-through text-text-secondary' : 'text-text-primary'
                }`}
              >
                {plan.text}
              </span>

              <button
                onClick={() => deleteTomorrowPlan(date, plan.id)}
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
              value={newPlanText}
              onChange={(e) => setNewPlanText(e.target.value)}
              onKeyDown={handleKeyPress}
              onBlur={() => {
                if (!newPlanText.trim()) {
                  setIsAdding(false);
                }
              }}
              placeholder="What do you plan to do?"
              className="flex-1 px-3 py-2 border border-day-empty-border rounded-lg focus:outline-none focus:ring-2 focus:ring-action-primary"
              autoFocus
            />
            <button
              onClick={handleAddPlan}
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
            <span>Add plan</span>
          </button>
        )}
      </div>
    </div>
  );
}
