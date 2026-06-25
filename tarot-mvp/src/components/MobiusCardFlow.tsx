import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimationFrame } from 'framer-motion';

type MobiusCardFlowProps = {
  cardCount?: number;
};

type FlowSize = {
  width: number;
  height: number;
};

const TAU = Math.PI * 2;

export function MobiusCardFlow({ cardCount = 22 }: MobiusCardFlowProps) {
  const safeCardCount = Math.min(Math.max(cardCount, 1), 22);
  const cards = useMemo(() => Array.from({ length: safeCardCount }, (_, index) => index), [safeCardCount]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<FlowSize>({ width: 680, height: 430 });
  const [time, setTime] = useState(0);

  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    const resizeObserver = new ResizeObserver(([entry]) => {
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height
      });
    });

    resizeObserver.observe(element);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    visibilityObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  useAnimationFrame((frameTime) => {
    if (visible) {
      setTime(frameTime / 1000);
    }
  });

  const amplitudeX = Math.min(size.width * 0.39, 360);
  const amplitudeY = Math.min(size.height * 0.39, 178);
  const flowSpeed = 0.26;

  return (
    <div className="mobius-card-flow" ref={containerRef} aria-hidden="true">
      <div className="mobius-core" />
      <div className="mobius-path mobius-path-a" />
      <div className="mobius-path mobius-path-b" />

      {cards.map((card) => {
        const t = (card / safeCardCount) * TAU + time * flowSpeed;
        const x = amplitudeX * Math.sin(t);
        const y = amplitudeY * Math.sin(t) * Math.cos(t);
        const depth = Math.cos(t);
        const frontFactor = (depth + 1) / 2;
        const scale = 0.62 + frontFactor * 0.46;
        const opacity = 0.34 + frontFactor * 0.58;
        const blur = depth < -0.1 ? (1 - frontFactor) * 2.2 : 0;
        const rotate = Math.sin(t) * 28 + depth * 12;
        const zIndex = Math.round(10 + frontFactor * 30);

        return (
          <div
            key={card}
            className="mobius-card-shell"
            style={{
              opacity,
              zIndex,
              filter: `blur(${blur}px) drop-shadow(0 0 ${8 + frontFactor * 18}px rgba(244, 198, 107, ${0.18 + frontFactor * 0.34}))`,
              transform: `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) rotate(${rotate}deg) scale(${scale})`
            }}
          >
            <motion.img
              className="mobius-card"
              src="/card-back.png"
              alt=""
              whileHover={{
                scale: 1.1,
                filter: 'drop-shadow(0 0 28px rgba(244, 198, 107, 0.92))'
              }}
              transition={{ duration: 0.18 }}
            />
          </div>
        );
      })}
    </div>
  );
}
