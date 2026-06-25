import { motion } from 'framer-motion';
import { TarotCard } from './TarotCard';
import type { DrawnTarotCard } from '../engine/drawCards';

type ReadingSpreadProps = {
  cards: DrawnTarotCard[];
  flippedIds: Set<string>;
  onFlip: (positionId: string) => void;
};

export function ReadingSpread({ cards, flippedIds, onFlip }: ReadingSpreadProps) {
  return (
    <motion.section className="reading-spread" aria-label="三牌阵">
      {cards.map((card, index) => (
        <motion.div
          className="spread-slot"
          key={`${card.position.id}-${card.card.id}`}
          initial={{ opacity: 0, scale: 0.58, y: -120, rotate: -18 + index * 18 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          transition={{
            delay: index * 0.18,
            duration: 0.62,
            ease: [0.2, 0.82, 0.2, 1.02]
          }}
        >
          <motion.div
            className="slot-aura"
            initial={{ opacity: 0.9, scale: 0.78 }}
            animate={{ opacity: [0.9, 0.35, 0.65], scale: [0.78, 1.12, 1] }}
            transition={{ duration: 0.9, delay: index * 0.18 }}
          />
          <span className="slot-label">{card.position.name}</span>
          <TarotCard card={card} flipped={flippedIds.has(card.position.id)} onFlip={() => onFlip(card.position.id)} />
        </motion.div>
      ))}
    </motion.section>
  );
}
