import { motion } from 'framer-motion';
import { GlowButton } from './GlowButton';
import type { TarotTopic } from '../data/topics';
import type { DrawnTarotCard } from '../engine/drawCards';

type ResultPanelProps = {
  selectedTopic: TarotTopic;
  cards: DrawnTarotCard[];
  aiResult: string;
  error: string | null;
  loading: boolean;
  onAskAI: () => void;
  onRedraw: () => void;
  onChangeTopic: () => void;
  onHome: () => void;
};

export function ResultPanel({
  selectedTopic,
  cards,
  aiResult,
  error,
  loading,
  onAskAI,
  onRedraw,
  onChangeTopic,
  onHome
}: ResultPanelProps) {
  return (
    <motion.section
      className="result-panel"
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.42, ease: 'easeOut' }}
    >
      <header className="result-header">
        <p>占卜方向</p>
        <h1>{selectedTopic.label}</h1>
        <span>{selectedTopic.description}</span>
      </header>

      <div className="result-card-list" aria-label="本次牌阵">
        {cards.map((card) => (
          <article className="result-card-item" key={`${card.position.id}-${card.card.id}`}>
            <span>{card.position.name}</span>
            <strong>{card.card.name}</strong>
            <small>{card.reversed ? '逆位' : '正位'}</small>
          </article>
        ))}
      </div>

      {loading && (
        <div className="reading-loading">
          <span className="loading-orbit" />
          <p>星象正在汇聚，牌意正在显现……</p>
        </div>
      )}

      {error && <p className="error-text">{error}</p>}

      {aiResult && <article className="ai-reading result-reading">{aiResult}</article>}

      <div className="result-actions">
        <GlowButton onClick={onAskAI} disabled={loading}>
          {loading ? '重新解读中...' : '重新解读'}
        </GlowButton>
        <GlowButton variant="secondary" onClick={onRedraw} disabled={loading}>
          重新抽牌
        </GlowButton>
        <GlowButton variant="secondary" onClick={onChangeTopic} disabled={loading}>
          更换方向
        </GlowButton>
        <GlowButton variant="secondary" onClick={onHome} disabled={loading}>
          返回首页
        </GlowButton>
      </div>
    </motion.section>
  );
}
