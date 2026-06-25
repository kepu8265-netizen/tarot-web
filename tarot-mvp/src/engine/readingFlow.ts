import type { TarotTopic } from '../data/topics';
import type { TarotCardInfo } from '../data/tarotDeck';
import type { DrawnTarotCard } from './drawCards';

export type AppStep = 'home' | 'topic' | 'draw' | 'reveal' | 'result';

export type ReadingFlowState = {
  step: AppStep;
  selectedTopic: TarotTopic | null;
  deckCards: TarotCardInfo[];
  selectedCards: DrawnTarotCard[];
  revealedCards: string[];
  aiResult: string;
  loading: boolean;
  error: string | null;
};

export function createShuffledDeck(deck: TarotCardInfo[], random: () => number = Math.random) {
  const shuffled = [...deck];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

export function createInitialFlowState(deck: TarotCardInfo[], random: () => number = Math.random): ReadingFlowState {
  return {
    step: 'home',
    selectedTopic: null,
    deckCards: createShuffledDeck(deck, random),
    selectedCards: [],
    revealedCards: [],
    aiResult: '',
    loading: false,
    error: null
  };
}

export function resetAllState(
  state: ReadingFlowState,
  deck: TarotCardInfo[],
  random: () => number = Math.random
): ReadingFlowState {
  return {
    ...state,
    step: 'home',
    selectedTopic: null,
    deckCards: createShuffledDeck(deck, random),
    selectedCards: [],
    revealedCards: [],
    aiResult: '',
    loading: false,
    error: null
  };
}

export function resetReadingStateState(
  state: ReadingFlowState,
  deck: TarotCardInfo[],
  random: () => number = Math.random
): ReadingFlowState {
  return {
    ...state,
    deckCards: createShuffledDeck(deck, random),
    selectedCards: [],
    revealedCards: [],
    aiResult: '',
    loading: false,
    error: null
  };
}

export function resetForRedrawState(
  state: ReadingFlowState,
  deck: TarotCardInfo[],
  random: () => number = Math.random
): ReadingFlowState {
  return {
    ...resetReadingStateState(state, deck, random),
    step: 'draw'
  };
}
