export interface Deck {
  id: string;
  name: string;
  description?: string;
  created: number;
}

export type NoteType = 'basic' | 'cloze';

export interface Note {
  id: string;
  deckId: string;
  type: NoteType;
  fields: {
    front: string; // Used as full text for Cloze
    back: string;  // Extra info for Cloze
  };
  created: number;
}

export type QueueType = 'new' | 'learning' | 'review';

export interface Card {
  id: string;
  noteId: string;
  deckId: string;
  ord: number; // 0 for Basic, or the cloze index (c1, c2...)
  
  // Scheduling
  queue: QueueType;
  due: number; // Timestamp for learning, Days for review
  interval: number; // In days
  ease: number; // Multiplier (e.g., 2.5)
  reps: number;
  lapses: number;
  
  // Content Cache (for performance)
  front: string;
  back: string;
}

export interface ReviewLog {
  id: string;
  cardId: string;
  rating: 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
  time: number;
  lastInterval: number;
  newInterval: number;
}

export interface SchedulerStats {
  new: number;
  learning: number;
  review: number;
}