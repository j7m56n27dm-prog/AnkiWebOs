import React, { useState, useEffect, useRef } from 'react';
import { Deck, Note, Card } from '../types';
import { dbService } from '../services/db';
import { getClozeIndices, generateClozeContent } from '../utils/clozeParser';

export const AddCardForm: React.FC = () => {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selectedDeckId, setSelectedDeckId] = useState('');
  const [type, setType] = useState<'basic' | 'cloze'>('basic');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [status, setStatus] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  
  const frontInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    dbService.getAllDecks().then(data => {
      setDecks(data);
      if (data.length > 0) setSelectedDeckId(data[0].id);
    });
  }, []);

  const insertCloze = () => {
    if (!frontInputRef.current) return;
    
    const textarea = frontInputRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selection = text.substring(start, end);

    // Calculate next c number based on existing text
    const indices = getClozeIndices(text);
    const nextNum = indices.length > 0 ? Math.max(...indices) + 1 : 1;

    let replacement = '';
    let newCursorPos = 0;

    if (!selection) {
        replacement = `{{c${nextNum}::...}}`;
        // Position cursor inside the ...
        newCursorPos = start + 3 + nextNum.toString().length + 2; 
    } else {
        replacement = `{{c${nextNum}::${selection}}}`;
        newCursorPos = start + replacement.length;
    }

    const newText = text.substring(0, start) + replacement + text.substring(end);
    setFront(newText);
    
    // Re-focus and set cursor
    setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeckId) {
        setStatus({msg: 'Please select a deck.', type: 'error'});
        return;
    }
    if (!front.trim()) {
        setStatus({msg: 'Front field is required.', type: 'error'});
        return;
    }

    try {
      const noteId = crypto.randomUUID();
      const now = Date.now();
      
      const newNote: Note = {
        id: noteId,
        deckId: selectedDeckId,
        type,
        fields: { front, back },
        created: now
      };

      const cards: Card[] = [];

      // Convert newlines to <br> for HTML display compatibility
      const safeFront = front.replace(/\n/g, '<br>');
      const safeBack = back.replace(/\n/g, '<br>');

      if (type === 'basic') {
        cards.push({
          id: crypto.randomUUID(),
          noteId,
          deckId: selectedDeckId,
          ord: 0,
          queue: 'new',
          due: now,
          interval: 0,
          ease: 2.5,
          reps: 0,
          lapses: 0,
          front: safeFront,
          back: safeBack
        });
      } else if (type === 'cloze') {
        const indices = getClozeIndices(front); // Use raw front to find indices
        
        if (indices.length === 0) {
            setStatus({msg: 'No cloze deletions found (e.g. {{c1::text}}).', type: 'error'});
            return;
        }
        
        // Generate one card for each unique index (c1, c2, c3...)
        indices.forEach(index => {
            // Pass the HTML-safe string to the generator
            const content = generateClozeContent(safeFront, index);
            
            cards.push({
                id: crypto.randomUUID(),
                noteId,
                deckId: selectedDeckId,
                ord: index,
                queue: 'new',
                due: now,
                interval: 0,
                ease: 2.5,
                reps: 0,
                lapses: 0,
                front: content.front,
                back: `${content.back}${safeBack ? `<br/><br/><div class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">${safeBack}</div>` : ''}`
            });
        });
      }

      await dbService.addNote(newNote, cards);
      
      setStatus({msg: 'Card saved!', type: 'success'});
      setFront('');
      setBack('');
      
      setTimeout(() => setStatus(null), 2000);
      
    } catch (err) {
      console.error(err);
      setStatus({msg: 'Error saving card.', type: 'error'});
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5 animate-fade-in-up pb-10">
       <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Add Card</h2>
            {status && (
                <div className={`px-3 py-1.5 rounded-lg text-xs font-bold animate-pulse shadow-sm ${status.type === 'success' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'}`}>
                    {status.msg}
                </div>
            )}
       </div>
       
       <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1C1C1E] p-5 rounded-[22px] shadow-sm border border-gray-200/50 dark:border-gray-800 transition-colors">
          
          {/* Deck Selector */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide ml-1">Deck</label>
            <div className="relative">
                <select 
                    value={selectedDeckId} 
                    onChange={e => setSelectedDeckId(e.target.value)}
                    className="w-full appearance-none bg-[#F2F2F7] dark:bg-[#2C2C2E] border-0 text-gray-900 dark:text-white text-[15px] rounded-xl focus:ring-2 focus:ring-[#007AFF] block p-3.5 pr-8 font-medium transition-colors"
                >
                    {decks.length === 0 && <option value="">Create a deck first...</option>}
                    {decks.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                    <i className="fa-solid fa-chevron-down text-xs"></i>
                </div>
            </div>
          </div>

          {/* Type Selector */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide ml-1">Card Type</label>
            <div className="grid grid-cols-2 gap-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] p-1 rounded-xl">
                <button
                    type="button"
                    onClick={() => setType('basic')}
                    className={`py-2.5 text-[13px] font-semibold rounded-[10px] transition-all duration-200 ${type === 'basic' ? 'bg-white dark:bg-[#3A3A3C] text-black dark:text-white shadow-sm scale-[1.02]' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >
                    Basic
                </button>
                <button
                    type="button"
                    onClick={() => setType('cloze')}
                    className={`py-2.5 text-[13px] font-semibold rounded-[10px] transition-all duration-200 ${type === 'cloze' ? 'bg-white dark:bg-[#3A3A3C] text-black dark:text-white shadow-sm scale-[1.02]' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >
                    Cloze
                </button>
            </div>
          </div>

          {/* Front Field */}
          <div className="space-y-2 relative">
            <div className="flex justify-between items-center ml-1">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">
                    {type === 'cloze' ? 'Text (Use {{c1::...}})' : 'Front'}
                </label>
                {type === 'cloze' && (
                    <button 
                        type="button" 
                        onClick={insertCloze} 
                        className="text-[11px] bg-blue-50 dark:bg-blue-500/10 text-[#007AFF] dark:text-blue-400 px-2.5 py-1 rounded-md font-bold hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors border border-blue-100 dark:border-blue-500/20"
                    >
                        <i className="fa-solid fa-code mr-1"></i>Insert Cloze
                    </button>
                )}
            </div>
            <textarea
                ref={frontInputRef}
                value={front}
                onChange={e => setFront(e.target.value)}
                rows={6}
                className="w-full bg-[#F2F2F7] dark:bg-[#2C2C2E] border-0 text-gray-900 dark:text-white text-[16px] leading-relaxed rounded-xl focus:ring-2 focus:ring-[#007AFF] block p-4 font-normal placeholder-gray-400 dark:placeholder-gray-600 resize-none transition-colors"
                placeholder={type === 'cloze' ? "The {{c1::capital}} of France is {{c2::Paris}}." : "Question or main text"}
            />
          </div>

          {/* Back Field */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide ml-1">Back (Extra)</label>
            <textarea
                value={back}
                onChange={e => setBack(e.target.value)}
                rows={3}
                className="w-full bg-[#F2F2F7] dark:bg-[#2C2C2E] border-0 text-gray-900 dark:text-white text-[16px] leading-relaxed rounded-xl focus:ring-2 focus:ring-[#007AFF] block p-4 font-normal placeholder-gray-400 dark:placeholder-gray-600 resize-none transition-colors"
                placeholder="Extra info shown after answering..."
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#007AFF] hover:bg-[#0062cc] active:scale-[0.98] text-white font-semibold text-[15px] py-4 rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-200 mt-2"
          >
            Add Card
          </button>
       </form>
       
       <p className="text-center text-[10px] text-gray-400 dark:text-gray-600 px-4">
         Tip: In Cloze mode, use the button or type <code>{`{{c1::answer::hint}}`}</code> manually.
       </p>
    </div>
  );
};