import { describe, expect, it } from 'vitest';
import { getLegacyTarotCardImageUrl, getRemoteTarotCardImageUrl, getTarotCardImageUrl, tarotDeck } from './tarotDeck';

describe('tarotDeck image paths', () => {
  it('builds local renamed asset paths from numeric ids', () => {
    expect(getTarotCardImageUrl(0)).toBe('/cards/major/00_the_fool.jpg');
    expect(getTarotCardImageUrl(22)).toBe('/cards/wands/wands_ace.jpg');
    expect(getTarotCardImageUrl(36)).toBe('/cards/cups/cups_ace.jpg');
    expect(getTarotCardImageUrl(50)).toBe('/cards/swords/swords_ace.jpg');
    expect(getTarotCardImageUrl(77)).toBe('/cards/pentacles/pentacles_king.jpg');
  });

  it('builds legacy numeric asset paths for unrenamed public/cards files', () => {
    expect(getLegacyTarotCardImageUrl(0)).toBe('/cards/00.jpg');
    expect(getLegacyTarotCardImageUrl(7)).toBe('/cards/07.jpg');
    expect(getLegacyTarotCardImageUrl(77)).toBe('/cards/77.jpg');
  });

  it('builds remote raw asset URLs when local files are not present yet', () => {
    expect(getRemoteTarotCardImageUrl(0)).toBe('https://raw.githubusercontent.com/JulianDF/tarot-deck-assets/main/00.jpg');
    expect(getRemoteTarotCardImageUrl(77)).toBe('https://raw.githubusercontent.com/JulianDF/tarot-deck-assets/main/77.jpg');
  });

  it('contains the full 78-card deck with suit and image metadata', () => {
    expect(tarotDeck).toHaveLength(78);
    expect(tarotDeck[0]).toMatchObject({
      id: 0,
      arcana: '大阿尔卡那',
      suit: 'major',
      image: '/cards/major/00_the_fool.jpg'
    });
    expect(tarotDeck[77]).toMatchObject({
      id: 77,
      arcana: '小阿尔卡那',
      suit: 'pentacles',
      image: '/cards/pentacles/pentacles_king.jpg'
    });
  });
});
