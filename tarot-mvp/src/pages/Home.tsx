import { motion } from 'framer-motion';
import { GlowButton } from '../components/GlowButton';
import { MobiusCardFlow } from '../components/MobiusCardFlow';
import { MysticBackground } from '../components/MysticBackground';

type HomeProps = {
  onStart: () => void;
  onHistory: () => void;
};

export function Home({ onStart, onHistory }: HomeProps) {
  return (
    <main className="home-page">
      <MysticBackground />
      <MobiusCardFlow cardCount={22} />
      <motion.section
        className="home-copy"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.5 }}
      >
        <p>让牌阵揭示潜意识中的答案</p>
        <h1>AI Tarot Reading</h1>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <GlowButton onClick={onStart}>开始占卜</GlowButton>
          <GlowButton variant="secondary" onClick={onHistory}>历史记录</GlowButton>
        </div>
      </motion.section>
    </main>
  );
}
