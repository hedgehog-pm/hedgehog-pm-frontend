import React from 'react';

import backgroundUrl from 'assets/auth-background.svg';

type BackgroundProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>;

export default function Background(props: BackgroundProps) {
  return <img src={backgroundUrl} width={1031} height={1053} alt="" aria-hidden {...props} />;
}
