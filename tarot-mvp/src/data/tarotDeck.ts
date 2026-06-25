import { majorCardNames, minorRanks, minorSuits } from './cardNames';
import type { TarotCardInfo, TarotSuit } from './cardNames';

export type { TarotCardInfo, TarotSuit };

const majorLabels = [
  '愚者', '魔术师', '女祭司', '皇后', '皇帝', '教皇', '恋人',
  '战车', '力量', '隐者', '命运之轮', '正义', '倒吊人',
  '死神', '节制', '恶魔', '高塔', '星星', '月亮', '太阳', '审判', '世界'
] as const;

const minorRankLabels = [
  '王牌', '二', '三', '四', '五', '六', '七', '八', '九', '十',
  '侍从', '骑士', '王后', '国王'
] as const;

const suitLabels: Record<string, string> = {
  wands: '权杖',
  cups: '圣杯',
  swords: '宝剑',
  pentacles: '星币'
};

function buildMajorCards(): TarotCardInfo[] {
  return majorCardNames.map((fileName, id) => ({
    id,
    name: majorLabels[id],
    arcana: '大阿尔卡那',
    suit: 'major',
    image: `/cards/major/${fileName}.jpg`
  }));
}

function buildMinorCards(): TarotCardInfo[] {
  return minorSuits.flatMap(({ suit, startId }) =>
    minorRanks.map((rank, index) => ({
      id: startId + index,
      name: `${suitLabels[suit]}${minorRankLabels[index]}`,
      arcana: '小阿尔卡那',
      suit,
      image: `/cards/${suit}/${suit}_${rank}.jpg`
    }))
  );
}

export const tarotDeck: TarotCardInfo[] = [...buildMajorCards(), ...buildMinorCards()];

export function getTarotCardImageUrl(id: number) {
  return tarotDeck.find((card) => card.id === id)?.image ?? `/cards/major/${String(id).padStart(2, '0')}.jpg`;
}

export function getLegacyTarotCardImageUrl(id: number) {
  return `/cards/${String(id).padStart(2, '0')}.jpg`;
}

export function getRemoteTarotCardImageUrl(id: number) {
  return `https://raw.githubusercontent.com/JulianDF/tarot-deck-assets/main/${String(id).padStart(2, '0')}.jpg`;
}
