import React, { useState, useEffect } from 'react';
import { Deck } from '../types';
import { dbService } from '../services/db';

interface DeckListProps {
  onSelectDeck: (deckId: string) => void;
}

export const DeckList: React.FC<DeckListProps> = ({ onSelectDeck }) => {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deckToDelete, setDeckToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadDecks();
  }, []);

  const loadDecks = async () => {
    try {
        const loaded = await dbService.getAllDecks();
        setDecks(loaded);
    } catch (e) {
        console.error("Failed to load decks", e);
    } finally {
        setIsLoading(false);
    }
  };

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckName.trim()) return;
    try {
      await dbService.addDeck(newDeckName);
      setNewDeckName('');
      setIsCreating(false);
      loadDecks();
    } catch (err) {
      alert("Error creating deck. Try a different name.");
    }
  };

  const confirmDelete = async () => {
      if (deckToDelete) {
          await dbService.deleteDeck(deckToDelete);
          setDeckToDelete(null);
          loadDecks();
      }
  };

  return (
    <div className="space-y-6 animate-fade-in-up pb-20 relative">
      <div className="flex justify-between items-end px-2 mb-4">
        <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Library</h2>
            <p className="text-sm text-gray-400 font-medium mt-1">{decks.length} Decks</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-[#007AFF] text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform hover:bg-[#0062CC]"
        >
          <i className="fa-solid fa-plus text-sm"></i>
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreateDeck} className="bg-white dark:bg-[#1C1C1E] p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 mb-6 flex flex-col gap-3 animate-slide-down">
          <input
            autoFocus
            type="text"
            value={newDeckName}
            onChange={(e) => setNewDeckName(e.target.value)}
            placeholder="Name your new deck"
            className="w-full bg-[#F2F2F7] dark:bg-[#2C2C2E] border-none rounded-xl px-4 py-3 text-[15px] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#007AFF] placeholder-gray-400"
          />
          <div className="flex gap-3">
             <button type="submit" className="flex-1 bg-[#007AFF] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0062CC]">
                Create Deck
             </button>
             <button type="button" onClick={() => setIsCreating(false)} className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700">
                Cancel
             </button>
          </div>
        </form>
      )}

      {/* Custom Confirmation Modal */}
      {deckToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-2xl w-full max-w-xs overflow-hidden scale-100 animate-scale-up border border-gray-100 dark:border-gray-700">
            <div className="p-6 text-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Delete Deck?</h3>
              <p className="text-[13px] leading-relaxed text-gray-500 dark:text-gray-400">
                This will permanently delete this deck and all its {decks.find(d => d.id === deckToDelete)?.name ? 'cards' : 'contents'}. This action cannot be undone.
              </p>
            </div>
            <div className="flex border-t border-gray-200 dark:border-gray-800">
              <button 
                onClick={() => setDeckToDelete(null)}
                className="flex-1 py-3.5 text-[17px] text-gray-600 dark:text-gray-400 font-medium active:bg-gray-50 dark:active:bg-[#2C2C2E] transition-colors"
              >
                Cancel
              </button>
              <div className="w-px bg-gray-200 dark:bg-gray-800"></div>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3.5 text-[17px] text-[#FF3B30] font-bold active:bg-gray-50 dark:active:bg-[#2C2C2E] transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-10">
            <div className="inline-block w-6 h-6 border-2 border-[#007AFF] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : decks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                <i className="fa-solid fa-box-open text-3xl text-gray-400 dark:text-gray-500"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Decks Yet</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs">Tap the + button above to create your first deck and start studying.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {decks.map((deck) => (
            <div
              key={deck.id}
              onClick={() => onSelectDeck(deck.id)}
              className="group bg-white dark:bg-[#1C1C1E] p-5 rounded-[18px] shadow-sm border border-gray-100 dark:border-gray-800 active:scale-[0.98] transition-all cursor-pointer relative"
            >
              <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-[#007AFF]">
                          <i className="fa-solid fa-layer-group text-lg"></i>
                      </div>
                      <div>
                          <h3 className="text-[17px] font-semibold text-gray-900 dark:text-white leading-tight">{deck.name}</h3>
                          <span className="text-xs text-gray-400 font-medium">Tap to open</span>
                      </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-gray-300 dark:text-gray-600 text-xs"></i>
              </div>
              
              <button 
                onClick={(e) => {
                    e.stopPropagation();
                    setDeckToDelete(deck.id);
                }}
                className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-500 dark:hover:text-red-400"
                title="Delete Deck"
              >
                  <i className="fa-solid fa-trash-can"></i>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};