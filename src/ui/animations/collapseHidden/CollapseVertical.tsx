import React, { type PropsWithChildren } from 'react';
import { m, LazyMotion, domAnimation } from 'framer-motion';

type TProps = PropsWithChildren & {
  isOpen: boolean;
  direction?: 'left' | 'right';
  className?: string;
  disableOverflowHidden?: boolean;
  defaultWidth?: 'auto' | 0
}

export const COLLAPSE_DURATION_MS = 250;
const COLLAPSE_DURATION_S = COLLAPSE_DURATION_MS / 1000;

export default function CollapseVertical(props: TProps) {
  const {
    isOpen,
    direction = 'right',
    className,
    disableOverflowHidden,
    defaultWidth,
    children,
  } = props;

  const animate = {
    transition: { type: 'tween', duration: COLLAPSE_DURATION_S },
    width: isOpen ? 'auto' : 0,
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <div
        aria-expanded={isOpen}
        className={className}
        style={{
          display: 'flex',
          flexDirection: direction === 'left' ? 'row-reverse' : 'row',
        }}
      >
        <m.div
          style={{
            overflow: disableOverflowHidden ? 'unset' : 'hidden',
            whiteSpace: 'nowrap', // Prevents content wrapping during animation
          }}
          initial={{ width: defaultWidth ?? 0, opacity: 1 }}
          /*animate={animate}*/
          exit={{ width: 0, opacity: 1 }}
        >
          {children}
        </m.div>
      </div>
    </LazyMotion>
  );
}
