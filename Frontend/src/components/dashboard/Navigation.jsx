import React from 'react';

const TabButton = ({ 
  active, 
  onClick, 
  children, 
  badge,
  badgeColor = 'bg-blue-100 text-blue-600'
}) => (
  <button
    onClick={onClick}
    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
      active
        ? 'border-blue-500 text-blue-600'
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    }`}
  >
    <span className="flex items-center">
      {children}
      {badge !== undefined && badge > 0 && (
        <span className={`ml-2 ${badgeColor} py-0.5 px-2 rounded-full text-xs font-medium`}>
          {badge}
        </span>
      )}
    </span>
  </button>
);

export const Navigation = ({ activeTab, onTabChange, pendingCount, knowledgeCount }) => {
  const tabs = [
    {
      id: 'pending',
      name: 'Pending Requests',
      badge: pendingCount,
      badgeColor: 'bg-yellow-100 text-yellow-600'
    },
    {
      id: 'knowledge',
      name: 'Knowledge Base',
      badge: knowledgeCount,
      badgeColor: 'bg-gray-100 text-gray-600'
    }
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8">
          {tabs.map((tab) => (
            <TabButton
              key={tab.id}
              active={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              badge={tab.badge}
              badgeColor={tab.badgeColor}
            >
              {tab.name}
            </TabButton>
          ))}
        </div>
      </div>
    </nav>
  );
};