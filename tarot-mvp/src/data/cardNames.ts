export type TarotSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';

export type TarotCardInfo = {
  id: number;
  name: string;
  arcana: string;
  suit: TarotSuit;
  image: string;
};

export const majorCardNames = [
  '00_the_fool',
  '01_the_magician',
  '02_the_high_priestess',
  '03_the_empress',
  '04_the_emperor',
  '05_the_hierophant',
  '06_the_lovers',
  '07_the_chariot',
  '08_strength',
  '09_the_hermit',
  '10_wheel_of_fortune',
  '11_justice',
  '12_the_hanged_man',
  '13_death',
  '14_temperance',
  '15_the_devil',
  '16_the_tower',
  '17_the_star',
  '18_the_moon',
  '19_the_sun',
  '20_judgement',
  '21_the_world'
] as const;

export const minorRanks = ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'page', 'knight', 'queen', 'king'] as const;

export const minorSuits = [
  { suit: 'wands' as const, startId: 22 },
  { suit: 'cups' as const, startId: 36 },
  { suit: 'swords' as const, startId: 50 },
  { suit: 'pentacles' as const, startId: 64 }
] as const;
