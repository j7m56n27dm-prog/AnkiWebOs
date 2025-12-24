import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { DeckList } from './components/DeckList';
import { AddCardForm } from './components/AddCardForm';
import { Stats } from './components/Stats';
import { StudySession } from './components/StudySession';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('decks');
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  
  // Initialize dark mode from system preference or local storage
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('anki-theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('anki-theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleDeckSelect = (id: string) => {
    setSelectedDeckId(id);
  };

  const handleExitStudy = () => {
    setSelectedDeckId(null);
  };

  const renderContent = () => {
    if (selectedDeckId) {
      return (
        <StudySession deckId={selectedDeckId} onExit={handleExitStudy} />
      );
    }

    switch (activeTab) {
      case 'decks': return <DeckList onSelectDeck={handleDeckSelect} />;
      case 'add': return <AddCardForm />;
      case 'stats': return <Stats />;
      default: return <DeckList onSelectDeck={handleDeckSelect} />;
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <Layout 
        activeTab={selectedDeckId ? 'decks' : activeTab} // Keep 'decks' highlighted during study
        onTabChange={(tab) => { setSelectedDeckId(null); setActiveTab(tab); }}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      >
        {renderContent()}
      </Layout>
    </div>
  );
};

export default App;