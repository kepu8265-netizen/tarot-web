import { motion } from 'framer-motion';
import { GlowButton } from '../components/GlowButton';
import { MysticBackground } from '../components/MysticBackground';
import { TopicSelector } from '../components/TopicSelector';
import type { TarotTopic } from '../data/topics';

type TopicSelectProps = {
  selectedTopic: TarotTopic | null;
  onTopicSelect: (topic: TarotTopic) => void;
  onHome: () => void;
};

export function TopicSelect({ selectedTopic, onTopicSelect, onHome }: TopicSelectProps) {
  return (
    <main className="topic-page">
      <MysticBackground />
      <motion.header
        className="topic-header"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        <p>Choose Your Question Field</p>
        <h1>选择占卜方向</h1>
        <span>让牌阵聚焦在你真正想看清的领域。</span>
      </motion.header>
      <TopicSelector selectedTopic={selectedTopic} onSelect={onTopicSelect} />
      <div className="flow-actions">
        <GlowButton variant="secondary" onClick={onHome}>
          返回首页
        </GlowButton>
      </div>
    </main>
  );
}
