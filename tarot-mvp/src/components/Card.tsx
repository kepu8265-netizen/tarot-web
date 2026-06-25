import { memo } from 'react';
import { motion } from 'framer-motion';
import type { TarotCardInfo } from '../data/tarotDeck';

type CardProps = {
  card: TarotCardInfo;
  selected: boolean;
  disabled: boolean;
  index: number;
  onSelect: (card: TarotCardInfo) => void;
};

export const Card = memo(function Card({ card, selected, disabled, index, onSelect }: CardProps) {
  const unavailable = disabled || selected;

  return (
    <motion.div
      className={`deck-card ${selected ? 'is-selected' : ''}`}
      initial={{ opacity: 0, y: 18, scale: 0.94 }}
      animate={{ opacity: selected ? 0.5 : 1, y: 0, scale: selected ? 0.94 : 1 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.012, 0.28), ease: 'easeOut' }}
    >
      {!selected && <motion.img layoutId={`selected-card-${card.id}`} src="/card-back.png" alt="" loading="lazy" />}
      {selected && <img src="/card-back.png" alt="" loading="lazy" />}
      <button
        type="button"
        className="select-card-button"
        disabled={unavailable}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(card);
        }}
      >
        {selected ? '已选择' : '选择此牌'}
      </button>
    </motion.div>
  );
});
