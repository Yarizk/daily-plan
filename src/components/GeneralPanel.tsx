import { useState } from 'react';
import { GeneralToDosTab } from './tabs/GeneralToDosTab';
import { AllRemindersTab } from './tabs/AllRemindersTab';
import { RoutinesTab } from './tabs/RoutinesTab';

type TabType = 'todos' | 'reminders' | 'routines';

export function GeneralPanel() {
  const [activeTab, setActiveTab] = useState<TabType>('todos');

  const tabs = [
    { id: 'todos' as TabType, label: 'To-Dos', icon: '✓' },
    { id: 'reminders' as TabType, label: 'Reminders', icon: '🔔' },
    { id: 'routines' as TabType, label: 'Routines', icon: '🔄' },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Tab Headers */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex-1 px-4 py-3 text-sm font-medium transition-colors relative
              ${activeTab === tab.id
                ? 'text-action-primary bg-white'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }
            `}
          >
            <div className="flex items-center justify-center gap-2">
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </div>
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-action-primary"></div>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 flex flex-col" style={{ minHeight: 0 }}>
        {activeTab === 'todos' && <GeneralToDosTab />}
        {activeTab === 'reminders' && <AllRemindersTab />}
        {activeTab === 'routines' && <RoutinesTab />}
      </div>
    </div>
  );
}
