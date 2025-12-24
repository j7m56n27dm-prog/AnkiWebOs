import { Card, ReviewLog } from '../types';

// Constants
const LEARN_STEPS = [1 * 60 * 1000, 10 * 60 * 1000]; // 1 min, 10 min
const GRADUATING_INTERVAL = 1; // 1 day
const EASY_INTERVAL = 4; // 4 days
const STARTING_EASE = 2.5;

export const scheduleCard = (card: Card, rating: 1 | 2 | 3 | 4): { card: Card, log: ReviewLog } => {
  const now = Date.now();
  const newCard = { ...card };
  let interval = 0; // calculated interval in days for review, or ms for learning

  // 1 = Again, 2 = Hard, 3 = Good, 4 = Easy

  if (newCard.queue === 'new' || newCard.queue === 'learning') {
    // Learning Phase
    if (rating === 1) {
      // Again: Reset to first step
      newCard.queue = 'learning';
      newCard.due = now + LEARN_STEPS[0];
      newCard.interval = 0;
    } else if (rating === 2) {
      // Hard: Repeat current step (simplified)
      newCard.due = now + (LEARN_STEPS[0] * 1.5);
    } else if (rating === 3) {
      // Good
      if (newCard.interval === 0) {
        // Was at first step, move to second
        newCard.interval = 1; // Mark as passed first step
        newCard.due = now + LEARN_STEPS[1];
        newCard.queue = 'learning';
      } else {
        // Graduate
        newCard.queue = 'review';
        newCard.interval = GRADUATING_INTERVAL;
        newCard.due = now + (GRADUATING_INTERVAL * 24 * 60 * 60 * 1000);
        newCard.ease = STARTING_EASE;
      }
    } else if (rating === 4) {
      // Easy: Graduate immediately
      newCard.queue = 'review';
      newCard.interval = EASY_INTERVAL;
      newCard.due = now + (EASY_INTERVAL * 24 * 60 * 60 * 1000);
      newCard.ease = STARTING_EASE;
    }
  } else {
    // Review Phase (SM-2 simplified)
    if (rating === 1) {
      // Lapse
      newCard.queue = 'learning';
      newCard.due = now + LEARN_STEPS[0];
      newCard.interval = 1;
      newCard.ease = Math.max(1.3, newCard.ease - 0.2);
      newCard.lapses += 1;
    } else {
      // Success
      if (rating === 2) {
        newCard.ease = Math.max(1.3, newCard.ease - 0.15);
        newCard.interval = newCard.interval * 1.2;
      } else if (rating === 3) {
        newCard.interval = newCard.interval * newCard.ease;
      } else if (rating === 4) {
        newCard.ease += 0.15;
        newCard.interval = newCard.interval * newCard.ease * 1.3;
      }
      
      newCard.due = now + (newCard.interval * 24 * 60 * 60 * 1000);
    }
  }

  newCard.reps += 1;

  const log: ReviewLog = {
    id: crypto.randomUUID(),
    cardId: card.id,
    rating,
    time: now,
    lastInterval: card.interval,
    newInterval: newCard.interval
  };

  return { card: newCard, log };
};