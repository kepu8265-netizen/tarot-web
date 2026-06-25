import type { SpreadPosition } from '../data/spreads';
import type { TarotCardInfo } from '../data/tarotDeck';

export type DrawnTarotCard = {
  card: TarotCardInfo;
  position: SpreadPosition;
  reversed: boolean;
};

export function drawCards(
  deck: TarotCardInfo[],
  spread: SpreadPosition[],
  random: () => number = Math.random
): DrawnTarotCard[] {
  if (deck.length < spread.length) {
    throw new Error('Deck must contain at least as many cards as spread positions.');
  }

  const pool = [...deck];

  return spread.map((position) => {
    const index = Math.floor(random() * pool.length);
    const [card] = pool.splice(index, 1);

    return {
      card,
      position,
      reversed: random() >= 0.5
    };
  });
}
