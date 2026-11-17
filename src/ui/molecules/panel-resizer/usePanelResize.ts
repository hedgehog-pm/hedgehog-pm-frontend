import { RefObject, useRef, useState } from 'react';

type TParams = {
  panelRef: RefObject<HTMLElement>;
  fillRef: RefObject<HTMLElement>;
  minWidth: number;
  fillMinWidth: number;
};

export default function usePanelResize(params: TParams) {
  const {
    panelRef, fillRef, minWidth, fillMinWidth,
  } = params;

  const rangeRef = useRef({ start: 0, max: 0 });
  const [width, setWidth] = useState<number | null>(null);
  const [isResizing, setIsResizing] = useState(false);

  const onResizeStart = () => {
    const start = panelRef.current?.offsetWidth ?? 0;
    const spare = (fillRef.current?.offsetWidth ?? 0) - fillMinWidth;

    rangeRef.current = { start, max: Math.max(start + spare, minWidth) };
    setIsResizing(true);
  };

  const onResize = (offset: number) => {
    const { start, max } = rangeRef.current;

    setWidth(Math.min(Math.max(start - offset, minWidth), max));
  };

  const onResizeEnd = () => setIsResizing(false);

  const onReset = () => setWidth(null);

  return {
    width,
    isResizing,
    resizerProps: {
      onResizeStart, onResize, onResizeEnd, onReset,
    },
  };
}
