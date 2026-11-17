import React, { type PropsWithChildren, useRef, useState } from 'react';
import {
  domAnimation, LazyMotion, m, MotionConfig, useIsPresent,
} from 'framer-motion';

type TProps = PropsWithChildren & {
  isEnabled: boolean;
  className?: string;
  onExpanded?: (element: HTMLDivElement) => void;
};

const ENTER_HEIGHT_TRANSITION = { type: 'tween', ease: [0.45, 0, 0.55, 1], duration: 0.4 };
const ENTER_OPACITY_TRANSITION = { ...ENTER_HEIGHT_TRANSITION, duration: 0.35, delay: 0.05 };
const EXIT_HEIGHT_TRANSITION = { type: 'tween', ease: [0.4, 0, 0.2, 1], duration: 0.35 };
const EXIT_OPACITY_TRANSITION = { ...EXIT_HEIGHT_TRANSITION, duration: 0.2 };

export default function ExpandIn(props: TProps) {
  const {
    isEnabled, className, children, onExpanded,
  } = props;

  const ref = useRef<HTMLDivElement>(null);
  const [isExpanding, setExpanding] = useState(isEnabled);
  const isPresent = useIsPresent();

  const handleAnimationComplete = () => {
    if (!isExpanding) return;

    setExpanding(false);
    if (ref.current) onExpanded?.(ref.current);
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <m.div
          ref={ref}
          data-expanding={isExpanding || undefined}
          data-exiting={!isPresent || undefined}
          className={className}
          initial={isEnabled ? { height: 0, opacity: 0 } : false}
          /*animate={{
            height: 'auto',
            opacity: 1,
            transition: { height: ENTER_HEIGHT_TRANSITION, opacity: ENTER_OPACITY_TRANSITION },
            transitionEnd: { overflow: 'visible' },
          }}
          exit={{
            height: 0,
            opacity: 0,
            overflow: 'hidden',
            transition: { height: EXIT_HEIGHT_TRANSITION, opacity: EXIT_OPACITY_TRANSITION },
          }}*/
          style={{ overflow: 'hidden' }}
          onAnimationComplete={handleAnimationComplete}
        >
          {children}
        </m.div>
      </MotionConfig>
    </LazyMotion>
  );
}
