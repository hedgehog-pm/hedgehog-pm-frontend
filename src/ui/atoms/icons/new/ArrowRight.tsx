import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function ArrowRightIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="25" height="24" viewBox="0 0 25 24" fill="none" {...props}>
      <path
        d="M4.5 12H7M20.5 12L14.5 6M20.5 12L14.5 18M20.5 12H10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
