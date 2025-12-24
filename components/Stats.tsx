import React from 'react';

export const Stats: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight text-center">Statistics</h2>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#1C1C1E] p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-col items-center transition-colors">
            <span className="text-4xl font-bold text-[#007AFF] mb-2">0</span>
            <span className="text-xs text-gray-400 uppercase font-semibold">Cards Learned</span>
        </div>
        <div className="bg-white dark:bg-[#1C1C1E] p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-col items-center transition-colors">
            <span className="text-4xl font-bold text-[#34C759] mb-2">0%</span>
            <span className="text-xs text-gray-400 uppercase font-semibold">Retention</span>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C1C1E] p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 text-center transition-colors">
        <div className="text-gray-300 dark:text-gray-600 mb-4">
            <i className="fa-solid fa-chart-line text-5xl"></i>
        </div>
        <h3 className="text-gray-900 dark:text-white font-medium mb-1">Not enough data</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">Study more cards to see detailed analytics.</p>
      </div>
    </div>
  );
};