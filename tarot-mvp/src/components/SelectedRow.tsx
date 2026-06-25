import { motion } from 'framer-motion';
import type { DrawnTarotCard } from '../engine/drawCards';
import { threeCardSpread } from '../data/spreads';

type SelectedRowProps = {
  selectedCards: DrawnTarotCard[];
};

export function SelectedRow({ selectedCards }: SelectedRowProps) {
  return (
    <section className="selected-row-section" aria-label="已选之牌">
      <h2 className="selected-row-title">已选之牌（3张）</h2>
      <div className="selected-row">
        {threeCardSpread.map((position, index) => {
          const selected = selectedCards[index];

          return (
            <div className={`selected-slot-card ${selected ? 'is-filled' : ''}`} key={position.id}>
              <span>{position.name}</span>
              <div className="selected-card-frame">
                {selected ? (
                  <motion.img
                    layoutId={`selected-card-${selected.card.id}`}
                    src="/card-back.png"
                    alt={`${position.name}已选牌`}
                    transition={{ duration: 0.56, ease: 'easeInOut' }}
                  />
                ) : (
                  <img src="/card-back.png" alt={`${position.name}待选牌`} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
