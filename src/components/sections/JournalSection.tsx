import { useState, useEffect } from 'react';
import { useDayFlowStore } from '../../store/useDayFlowStore';

interface JournalSectionProps {
  date: string;
}

export function JournalSection({ date }: JournalSectionProps) {
  const getDayEntry = useDayFlowStore((state) => state.getDayEntry);
  const updateJournalEntry = useDayFlowStore((state) => state.updateJournalEntry);

  const entry = getDayEntry(date);
  const [text, setText] = useState(entry?.journalEntry || '');

  useEffect(() => {
    setText(entry?.journalEntry || '');
  }, [entry?.journalEntry]);

  const handleBlur = () => {
    if (text !== entry?.journalEntry) {
      updateJournalEntry(date, text);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-lg">✍️</span>
        <h3 className="text-lg font-semibold text-text-primary">What I Did Today</h3>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={handleBlur}
        placeholder="Reflect on your day... What happened? How did you feel?"
        className="w-full min-h-[120px] p-4 border border-day-empty-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-action-primary focus:border-transparent transition-all"
        rows={5}
      />
    </div>
  );
}
