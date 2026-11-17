import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function ArrowRightDoubleIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="25" height="24" viewBox="0 0 25 24" fill="none" {...props}>
      <path
        d="M9.00006 9L12.0001 12L9.00006 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.0001 9L16.0001 12L13.0001 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.5001 12C22.5001 16.714 22.5001 19.0711 21.0356 20.5355C19.5711 22 17.2141 22 12.5001 22C7.78602 22 5.42899 22 3.96453 20.5355C2.50006 19.0711 2.50006 16.714 2.50006 12C2.50006 7.28595 2.50006 4.92893 3.96453 3.46447C5.42899 2 7.78602 2 12.5001 2C17.2141 2 19.5711 2 21.0356 3.46447C22.0093 4.43821 22.3356 5.80655 22.445 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
