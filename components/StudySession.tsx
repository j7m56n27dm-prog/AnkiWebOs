import React, { useState, useEffect } from 'react';
import { Card } from '../types';
import { dbService } from '../services/db';
import { scheduleCard } from '../utils/scheduler';

interface StudySessionProps {
  deckId: string;
  onExit: () => void;
}

export const StudySession: React.FC<StudySessionProps> = ({ deckId, onExit }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const due = await dbService.getDueCards(deckId);
        if (mounted) {
          setCards(due);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to load cards", err);
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [deckId]);

  const currentCard = cards[currentIndex];

  const handleRate = async (rating: 1 | 2 | 3 | 4) => {
    if (!currentCard) return;

    // Smooth transition: Wait for flip back
    setIsFlipped(false);

    setTimeout(async () => {
        const { card: updatedCard, log } = scheduleCard(currentCard, rating);
        await dbService.updateCard(updatedCard, log);

        // Remove current card from queue
        const newCards = cards.filter((_, idx) => idx !== currentIndex);
        setCards(newCards);
        // Current index stays 0 as array shifts left
    }, 200); // Wait for flip animation to start
  };

  if (loading) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
            <div className="w-8 h-8 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mb-4"></div>
            <span className="text-sm font-medium">Loading cards...</span>
        </div>
      );
  }

  if (!currentCard) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-6 animate-fade-in">
        <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/30">
            <i className="fa-solid fa-check text-4xl text-white"></i>
        </div>
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">You're all done!</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto">No more cards due for today in this deck.</p>
        </div>
        <button 
          onClick={onExit}
          className="mt-8 bg-[#007AFF] active:bg-[#0056CC] text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-500/20 transition-all transform active:scale-95"
        >
          Back to Decks
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-4 px-1">
         <button onClick={onExit} className="text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600 dark:hover:text-gray-300 flex items-center">
            <i className="fa-solid fa-chevron-left mr-1"></i> Library
         </button>
         <div className="bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-[10px] font-bold px-2 py-1 rounded-full">
            {cards.length} REMAINING
         </div>
      </div>

      <div 
        className={`flex-1 relative card-container cursor-pointer mb-6 ${isFlipped ? 'card-flipped' : ''}`}
        onClick={() => !isFlipped && setIsFlipped(true)}
      >
        <div className="card-inner w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] rounded-[20px] bg-transparent">
             
             {/* FRONT */}
             <div className="card-front flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-gray-800 rounded-[20px]">
                <div 
                    className="text-[22px] leading-relaxed text-gray-900 dark:text-gray-100 font-medium select-text"
                    dangerouslySetInnerHTML={{ __html: currentCard.front }}
                />
                <div className="absolute bottom-8 text-xs font-semibold text-gray-300 dark:text-gray-600 uppercase tracking-widest pointer-events-none">
                    Tap to Flip
                </div>
             </div>

             {/* BACK */}
             <div className="card-back flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-gray-800 rounded-[20px] overflow-y-auto">
                 <div 
                    className="text-[22px] leading-relaxed text-gray-900 dark:text-gray-100 font-medium select-text"
                    dangerouslySetInnerHTML={{ __html: currentCard.back }}
                 />
             </div>

        </div>
      </div>

      {/* Answer Buttons - Fixed at bottom */}
      <div className={`grid grid-cols-4 gap-3 transition-all duration-300 ${isFlipped ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
         <button onClick={(e) => { e.stopPropagation(); handleRate(1); }} className="group flex flex-col items-center justify-center p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-gray-800 active:bg-gray-50 dark:active:bg-[#2C2C2E] shadow-sm transition-all">
            <span className="text-[15px] font-semibold text-[#FF3B30] mb-1">Again</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium group-active:text-gray-600">1m</span>
         </button>
         <button onClick={(e) => { e.stopPropagation(); handleRate(2); }} className="group flex flex-col items-center justify-center p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-gray-800 active:bg-gray-50 dark:active:bg-[#2C2C2E] shadow-sm transition-all">
            <span className="text-[15px] font-semibold text-[#FF9500] mb-1">Hard</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium group-active:text-gray-600">10m</span>
         </button>
         <button onClick={(e) => { e.stopPropagation(); handleRate(3); }} className="group flex flex-col items-center justify-center p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-gray-800 active:bg-gray-50 dark:active:bg-[#2C2C2E] shadow-sm transition-all">
            <span className="text-[15px] font-semibold text-[#34C759] mb-1">Good</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium group-active:text-gray-600">1d</span>
         </button>
         <button onClick={(e) => { e.stopPropagation(); handleRate(4); }} className="group flex flex-col items-center justify-center p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-gray-800 active:bg-gray-50 dark:active:bg-[#2C2C2E] shadow-sm transition-all">
            <span className="text-[15px] font-semibold text-[#007AFF] mb-1">Easy</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium group-active:text-gray-600">4d</span>
         </button>
      </div>
    </div>
  );
};