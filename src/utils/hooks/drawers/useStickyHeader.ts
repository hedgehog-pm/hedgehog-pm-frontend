import { type RefObject, useState } from 'react';
import useWindowScroll from '../useWindowScroll';

type TParams = {
  ref: RefObject<HTMLDivElement>;
}

export default function useStickyHeader(params: TParams) {
  const { ref } = params;

  const [isTop, setIsTop] = useState(false);

  const handleScroll = () => {
    const rect = ref.current?.getBoundingClientRect();

    if (!rect) return;

    const { top } = rect;

    setIsTop(!top);
  };

  useWindowScroll({ onScroll: handleScroll });

  return { isTop };
}
