import { describe, expect, it } from 'vitest';
import { tarotDeck } from '../data/tarotDeck';
import { tarotTopics } from '../data/topics';
import {
  createInitialFlowState,
  createShuffledDeck,
  resetAllState,
  resetForRedrawState,
  resetReadingStateState,
  type ReadingFlowState
} from './readingFlow';

function makeDirtyState(): ReadingFlowState {
  const topic = tarotTopics[0];
  const deckCards = createShuffledDeck(tarotDeck, () => 0.5);
  const firstCard = {
    card: deckCards[0],
    position: { id: 'past' as const, name: '过去', hint: 'past hint' },
    reversed: false
  };

  return {
    step: 'result',
    selectedTopic: topic,
    deckCards,
    selectedCards: [firstCard],
    revealedCards: ['past'],
    aiResult: 'old result',
    loading: true,
    error: 'old error'
  };
}

describe('reading flow reset helpers', () => {
  it('creates a full initial state for the home step', () => {
    const state = createInitialFlowState(tarotDeck, () => 0.5);

    expect(state.step).toBe('home');
    expect(state.selectedTopic).toBeNull();
    expect(state.selectedCards).toEqual([]);
    expect(state.revealedCards).toEqual([]);
    expect(state.aiResult).toBe('');
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.deckCards).toHaveLength(78);
  });

  it('resetAll clears every reading value and returns home', () => {
    const state = resetAllState(makeDirtyState(), tarotDeck, () => 0.5);

    expect(state.step).toBe('home');
    expect(state.selectedTopic).toBeNull();
    expect(state.selectedCards).toEqual([]);
    expect(state.revealedCards).toEqual([]);
    expect(state.aiResult).toBe('');
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.deckCards).toHaveLength(78);
  });

  it('resetReadingState keeps the selected topic and current step', () => {
    const dirty = makeDirtyState();
    const state = resetReadingStateState(dirty, tarotDeck, () => 0.5);

    expect(state.step).toBe('result');
    expect(state.selectedTopic).toBe(dirty.selectedTopic);
    expect(state.selectedCards).toEqual([]);
    expect(state.revealedCards).toEqual([]);
    expect(state.aiResult).toBe('');
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.deckCards).toHaveLength(78);
  });

  it('resetForRedraw keeps the topic and goes to draw', () => {
    const dirty = makeDirtyState();
    const state = resetForRedrawState(dirty, tarotDeck, () => 0.5);

    expect(state.step).toBe('draw');
    expect(state.selectedTopic).toBe(dirty.selectedTopic);
    expect(state.selectedCards).toEqual([]);
    expect(state.revealedCards).toEqual([]);
    expect(state.aiResult).toBe('');
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.deckCards).toHaveLength(78);
  });
});
