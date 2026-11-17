import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function BackRevertedIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="10" cy="10" r="10" transform="matrix(-1 0 0 1 22 2)" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 12H16M16 12L13 9M16 12L13 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
