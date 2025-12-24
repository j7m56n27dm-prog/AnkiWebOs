import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, isDarkMode, toggleTheme }) => {
  return (
    <div className="flex flex-col h-screen bg-[#F2F2F7] dark:bg-black text-gray-900 dark:text-white select-none transition-colors duration-300">
      {/* iOS/macOS Header */}
      <header className="h-[50px] bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-xl border-b border-gray-300/50 dark:border-gray-800/50 flex items-center justify-between px-4 sticky top-0 z-50 shadow-sm transition-colors">
        <div className="w-20 text-xs text-[#007AFF] font-medium cursor-pointer active:opacity-50">
           {activeTab === 'decks' && (
             // Placeholder or Back button logic if deeper navigation existed
             <span></span>
           )}
        </div>
        <div className="flex flex-col items-center">
            <h1 className="text-[17px] font-semibold text-black dark:text-white leading-tight">Anki</h1>
            <span className="text-[10px] text-gray-400 font-medium tracking-wide scale-90">©️MUHAMMAD DALER</span>
        </div>
        <div className="w-20 flex justify-end">
            <button 
              onClick={toggleTheme}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-yellow-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
               <i className={`fa-solid ${isDarkMode ? 'fa-sun' : 'fa-moon'} text-sm`}></i>
            </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth bg-[#F2F2F7] dark:bg-black">
        <div className="max-w-3xl mx-auto h-full p-4 md:p-6">
            {children}
        </div>
      </main>

      {/* iOS Tab Bar */}
      <nav className="h-[83px] bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-2xl border-t border-gray-300/50 dark:border-gray-800/50 flex justify-around items-start pt-2 pb-safe transition-colors">
        <button 
          onClick={() => onTabChange('decks')}
          className={`flex flex-col items-center justify-center w-20 space-y-1 transition-all active:scale-95 ${activeTab === 'decks' ? 'text-[#007AFF]' : 'text-gray-400 dark:text-gray-500'}`}
        >
          <i className={`fa-solid fa-layer-group text-[24px] ${activeTab === 'decks' ? 'opacity-100' : 'opacity-70'}`}></i>
          <span className="text-[10px] font-medium">Decks</span>
        </button>
        <button 
          onClick={() => onTabChange('add')}
          className={`flex flex-col items-center justify-center w-20 space-y-1 transition-all active:scale-95 ${activeTab === 'add' ? 'text-[#007AFF]' : 'text-gray-400 dark:text-gray-500'}`}
        >
          <i className={`fa-solid fa-plus-circle text-[24px] ${activeTab === 'add' ? 'opacity-100' : 'opacity-70'}`}></i>
          <span className="text-[10px] font-medium">Add</span>
        </button>
        <button 
          onClick={() => onTabChange('stats')}
          className={`flex flex-col items-center justify-center w-20 space-y-1 transition-all active:scale-95 ${activeTab === 'stats' ? 'text-[#007AFF]' : 'text-gray-400 dark:text-gray-500'}`}
        >
          <i className={`fa-solid fa-chart-simple text-[24px] ${activeTab === 'stats' ? 'opacity-100' : 'opacity-70'}`}></i>
          <span className="text-[10px] font-medium">Stats</span>
        </button>
      </nav>
    </div>
  );
};