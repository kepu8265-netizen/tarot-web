import { motion } from 'framer-motion';
import { GlowButton } from './GlowButton';

type ReadingPanelProps = {
  loading: boolean;
  reading: string;
  error: string;
  onRead: () => void;
  disabled: boolean;
};

export function ReadingPanel({ loading, reading, error, onRead, disabled }: ReadingPanelProps) {
  return (
    <section className="reading-panel">
      <GlowButton onClick={onRead} disabled={disabled || loading}>
        {loading ? '解读中...' : 'AI解读'}
      </GlowButton>

      {loading && (
        <motion.div className="reading-loading" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <span className="loading-orbit" />
          <p>星象正在汇聚，牌意正在显现……</p>
        </motion.div>
      )}

      {error && <p className="error-text">{error}</p>}
      {reading && (
        <motion.article
          className="ai-reading"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          {reading}
        </motion.article>
      )}
    </section>
  );
}
