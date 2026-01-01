import { useState, useEffect } from 'react';
import { format } from 'date-fns';

export function Clock() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-3 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
      <div className="flex flex-col">
        <span className="text-xs text-blue-600 font-medium">
          {format(currentTime, 'EEEE, MMMM d, yyyy')}
        </span>
        <span className="text-lg font-bold text-blue-700">
          {format(currentTime, 'HH:mm:ss')}
        </span>
      </div>
    </div>
  );
}
