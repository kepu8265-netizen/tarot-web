import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getLegacyTarotCardImageUrl, getRemoteTarotCardImageUrl, getTarotCardImageUrl } from '../data/tarotDeck';
import type { DrawnTarotCard } from '../engine/drawCards';

type TarotCardProps = {
  card: DrawnTarotCard;
  flipped: boolean;
  onFlip: () => void;
};

export function TarotCard({ card, flipped, onFlip }: TarotCardProps) {
  const [imageAttempt, setImageAttempt] = useState<'renamed' | 'legacy' | 'remote' | 'failed'>('renamed');
  const renamedImageUrl = card.card.image || getTarotCardImageUrl(card.card.id);
  const legacyImageUrl = getLegacyTarotCardImageUrl(card.card.id);
  const remoteImageUrl = getRemoteTarotCardImageUrl(card.card.id);
  const imageUrl = imageAttempt === 'legacy' ? legacyImageUrl : imageAttempt === 'remote' ? remoteImageUrl : renamedImageUrl;
  const imageFailed = imageAttempt === 'failed';

  useEffect(() => {
    setImageAttempt('renamed');
  }, [card.card.id]);

  function handleImageError() {
    setImageAttempt((current) => {
      if (current === 'renamed') {
        return 'legacy';
      }

      if (current === 'legacy') {
        return 'remote';
      }

      return 'failed';
    });
  }

  return (
    <button className={`tarot-card-button ${flipped ? 'is-flipped' : ''}`} type="button" onClick={onFlip}>
      <motion.div
        className="tarot-card"
        animate={{ rotateY: flipped ? 180 : 0, y: flipped ? -5 : 0 }}
        whileHover={{ y: -8, scale: 1.025 }}
        transition={{ duration: 0.62, ease: [0.22, 0.78, 0.2, 1] }}
      >
        <div className="tarot-face tarot-back">
          <img src="/card-back.png" alt="塔罗牌背" />
        </div>
        <div className={`tarot-face tarot-front ${imageFailed ? 'tarot-text-front' : 'tarot-image-front'}`}>
          {imageFailed ? (
            <>
              <span className="position-name">{card.position.name}</span>
              <strong>{card.card.name}</strong>
              <span>{card.reversed ? '逆位' : '正位'}</span>
              <small>{card.position.hint}</small>
            </>
          ) : (
            <>
              <img
                className={`tarot-card-image ${card.reversed ? 'is-reversed' : ''}`}
                src={imageUrl}
                alt={`${card.card.name}${card.reversed ? '逆位' : '正位'}`}
                onError={handleImageError}
              />
              <div className="tarot-card-caption">
                <span>{card.position.name}</span>
                <strong>{card.card.name}</strong>
                <span>{card.reversed ? '逆位' : '正位'}</span>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </button>
  );
}
