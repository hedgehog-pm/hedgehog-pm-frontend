import { useEffect } from 'react';

type TParams = {
  onScroll: () => void;
}

export default function useWindowScroll(params: TParams) {
  const { onScroll } = params;

  useEffect(() => {
    window.addEventListener('scroll', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [onScroll]);
}
