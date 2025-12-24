import { Deck, Note, Card, ReviewLog } from '../types';

const DB_NAME = 'AnkiMacOS_DB';
const DB_VERSION = 1;

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains('decks')) {
        db.createObjectStore('decks', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('notes')) {
        db.createObjectStore('notes', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('cards')) {
        const store = db.createObjectStore('cards', { keyPath: 'id' });
        store.createIndex('deckId', 'deckId', { unique: false });
        store.createIndex('due', 'due', { unique: false });
      }
      if (!db.objectStoreNames.contains('logs')) {
        const store = db.createObjectStore('logs', { keyPath: 'id' });
        store.createIndex('cardId', 'cardId', { unique: false });
      }
    };
  });
};

export const dbService = {
  async getAllDecks(): Promise<Deck[]> {
    const db = await initDB();
    return new Promise((resolve) => {
      const tx = db.transaction('decks', 'readonly');
      const store = tx.objectStore('decks');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
    });
  },

  async addDeck(name: string): Promise<void> {
    const db = await initDB();
    const id = crypto.randomUUID();
    const deck: Deck = { id, name, created: Date.now() };
    return new Promise((resolve, reject) => {
      const tx = db.transaction('decks', 'readwrite');
      tx.objectStore('decks').add(deck);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async addNote(note: Note, cards: Card[]): Promise<void> {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['notes', 'cards'], 'readwrite');
      
      tx.objectStore('notes').add(note);
      const cardStore = tx.objectStore('cards');
      cards.forEach(card => cardStore.add(card));

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async getDueCards(deckId: string): Promise<Card[]> {
    const db = await initDB();
    return new Promise((resolve) => {
      const tx = db.transaction('cards', 'readonly');
      const store = tx.objectStore('cards');
      const index = store.index('deckId');
      const req = index.getAll(deckId);
      
      req.onsuccess = () => {
        const allCards = req.result as Card[];
        const now = Date.now();
        // Simple filtering for 'due'
        // In a real app, this logic handles New vs Review queues differently
        const dueCards = allCards.filter(c => {
            if (c.queue === 'new') return true;
            if (c.queue === 'learning') return c.due <= now;
            if (c.queue === 'review') return c.due <= now; // Simplified timestamp/days mix
            return false;
        }).sort((a, b) => a.due - b.due);
        resolve(dueCards);
      };
    });
  },
  
  async updateCard(card: Card, log: ReviewLog): Promise<void> {
    const db = await initDB();
    return new Promise((resolve, reject) => {
       const tx = db.transaction(['cards', 'logs'], 'readwrite');
       tx.objectStore('cards').put(card);
       tx.objectStore('logs').add(log);
       tx.oncomplete = () => resolve();
       tx.onerror = () => reject(tx.error);
    });
  },

  async deleteDeck(id: string): Promise<void> {
      const db = await initDB();
      return new Promise((resolve, reject) => {
          const tx = db.transaction(['decks', 'cards', 'notes'], 'readwrite');
          
          // 1. Delete the deck itself
          tx.objectStore('decks').delete(id);

          // 2. Cascade delete: Delete all cards associated with this deck
          const cardStore = tx.objectStore('cards');
          const cardIndex = cardStore.index('deckId');
          const cardRequest = cardIndex.getAllKeys(id);
          
          cardRequest.onsuccess = () => {
             const cardKeys = cardRequest.result;
             cardKeys.forEach(key => {
                 cardStore.delete(key);
             });
          };

          // 3. Cascade delete: Delete all notes associated with this deck
          // 'notes' store has no deckId index, so we iterate via cursor.
          const noteStore = tx.objectStore('notes');
          const noteRequest = noteStore.openCursor();
          
          noteRequest.onsuccess = (event) => {
              const cursor = (event.target as IDBRequest).result as IDBCursorWithValue;
              if (cursor) {
                  if (cursor.value.deckId === id) {
                      cursor.delete();
                  }
                  cursor.continue();
              }
          };

          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
      });
  }
};