import React, { type PropsWithChildren, useRef } from 'react';
import { m, LazyMotion, domAnimation } from 'framer-motion';

type TProps = PropsWithChildren & {
  isOpen: boolean;
  className?: string;
  disableOverflowHidden?: boolean;
  animateOnMount?: boolean;
  onOpened?: (element: HTMLDivElement) => void;
}

export const COLLAPSE_DURATION_MS = 250;
const COLLAPSE_DURATION_S = COLLAPSE_DURATION_MS / 1000;

export default function Collapse(props: TProps) {
  const {
    isOpen, className, disableOverflowHidden, animateOnMount = true, children, onOpened,
  } = props;

  const ref = useRef<HTMLDivElement>(null);

  const handleAnimationComplete = () => {
    if (isOpen && ref.current) onOpened?.(ref.current);
  };

  const animate = {
    transition: { type: 'tween', duration: COLLAPSE_DURATION_S },
    height: isOpen ? 'auto' : 0,
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={ref} aria-expanded={isOpen} className={className}>
        <m.div
          style={{ overflow: disableOverflowHidden ? 'unset' : 'hidden' }}
          initial={animateOnMount ? { height: 0, opacity: 1 } : false}
          /*animate={animate}*/
          exit={{ height: 0, opacity: 1 }}
          onAnimationComplete={handleAnimationComplete}
        >
          {children}
        </m.div>
      </div>
    </LazyMotion>
  );
}
