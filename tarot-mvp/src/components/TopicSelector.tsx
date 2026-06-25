import { memo } from 'react';
import { motion } from 'framer-motion';
import { tarotTopics, type TarotTopic } from '../data/topics';

type TopicSelectorProps = {
  selectedTopic?: TarotTopic | null;
  onSelect: (topic: TarotTopic) => void;
};

export const TopicSelector = memo(function TopicSelector({ selectedTopic, onSelect }: TopicSelectorProps) {
  return (
    <section className="topic-selector" aria-label="选择占卜方向">
      {tarotTopics.map((topic, index) => {
        const selected = selectedTopic?.id === topic.id;

        return (
          <motion.button
            key={topic.id}
            className={`topic-card ${selected ? 'is-selected' : ''}`}
            type="button"
            onClick={() => onSelect(topic)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: index * 0.045 }}
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="topic-icon" aria-hidden="true">
              {topic.icon}
            </span>
            <span className="topic-title">{topic.label}</span>
            <span className="topic-description">{topic.description}</span>
          </motion.button>
        );
      })}
    </section>
  );
});
