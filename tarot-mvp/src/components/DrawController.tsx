import { LayoutGroup, motion } from 'framer-motion';
import { GlowButton } from './GlowButton';
import { SelectedRow } from './SelectedRow';
import { SwipeDeck } from './SwipeDeck';
import { threeCardSpread } from '../data/spreads';
import type { TarotCardInfo } from '../data/tarotDeck';
import type { DrawnTarotCard } from '../engine/drawCards';

type DrawPhase = 'browse' | 'selecting' | 'ready';

type DrawControllerProps = {
  deckCards: TarotCardInfo[];
  selectedCards: DrawnTarotCard[];
  onSelectCards: (cards: DrawnTarotCard[]) => void;
  onReveal: () => void;
};

function getPhase(selectedCount: number): DrawPhase {
  if (selectedCount === 0) return 'browse';
  if (selectedCount < 3) return 'selecting';
  return 'ready';
}

const PHASE_LABELS: Record<DrawPhase, string> = {
  browse: '浏览牌池',
  selecting: '正在选牌',
  ready: '选牌完成'
};

export function DrawController({ deckCards, selectedCards, onSelectCards, onReveal }: DrawControllerProps) {
  const phase = getPhase(selectedCards.length);
  const selectedIds = new Set(selectedCards.map((card) => card.card.id));

  function handleSelect(card: TarotCardInfo) {
    if (selectedCards.length >= 3 || selectedIds.has(card.id)) {
      return;
    }

    onSelectCards([
      ...selectedCards,
      {
        card,
        position: threeCardSpread[selectedCards.length],
        reversed: Math.random() >= 0.5
      }
    ]);
  }

  return (
    <LayoutGroup>
      <motion.section className="draw-controller" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <div className="draw-phase-label">
          <span>{PHASE_LABELS[phase]}</span>
          <p>{selectedCards.length}/3 已选</p>
        </div>

        <SwipeDeck cards={deckCards} selectedIds={selectedIds} disabled={phase === 'ready'} onSelect={handleSelect} />
        <SelectedRow selectedCards={selectedCards} />

        {phase === 'ready' && (
          <motion.div className="draw-ready-action" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <GlowButton onClick={onReveal}>进入翻牌仪式</GlowButton>
          </motion.div>
        )}
      </motion.section>
    </LayoutGroup>
  );
}
