import { memo, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

type GlowButtonProps = HTMLMotionProps<'button'> & {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
};

export const GlowButton = memo(function GlowButton({ children, className = '', variant = 'primary', ...props }: GlowButtonProps) {
  return (
    <motion.button
      className={`glow-button glow-button-${variant} ${className}`.trim()}
      type="button"
      whileHover={props.disabled ? undefined : { y: -2, scale: 1.03 }}
      whileTap={props.disabled ? undefined : { scale: 0.98 }}
      {...props}
    >
      <span>{children}</span>
    </motion.button>
  );
});
