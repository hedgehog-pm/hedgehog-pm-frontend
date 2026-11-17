import React, {
  KeyboardEvent, PointerEvent, useRef, useState,
} from 'react';
import clsx from 'clsx';

import classes from './PanelResizer.module.scss';

const KEYBOARD_STEP = 16;

const KEY_DIRECTIONS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
};

type TProps = {
  label: string;
  className?: string;
  onResizeStart: () => void;
  onResize: (offset: number) => void;
  onResizeEnd: () => void;
  onReset?: () => void;
};

export default function PanelResizer(props: TProps) {
  const {
    label, className, onResizeStart, onResize, onResizeEnd, onReset,
  } = props;

  const startXRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    startXRef.current = event.clientX;
    setIsDragging(true);
    onResizeStart();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;

    onResize(event.clientX - startXRef.current);
  };

  const handlePointerEnd = () => {
    if (startXRef.current === null) return;

    startXRef.current = null;
    setIsDragging(false);
    onResizeEnd();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = KEY_DIRECTIONS[event.key];
    if (!direction) return;

    event.preventDefault();
    onResizeStart();
    onResize(direction * KEYBOARD_STEP);
    onResizeEnd();
  };

  return (
    /* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
      -- a focusable separator is the ARIA window splitter, which is interactive */
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      /* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        -- the window splitter must be focusable to resize from the keyboard */
      tabIndex={0}
      className={clsx(classes.panel_resizer, {
        [classes.panel_resizer_dragging]: isDragging,
      }, className)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onKeyDown={handleKeyDown}
      onDoubleClick={onReset}
    >
      {isDragging && <div className={classes.panel_resizer__overlay} />}
    </div>
  );
}
