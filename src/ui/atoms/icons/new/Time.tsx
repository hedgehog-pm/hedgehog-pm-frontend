import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function TimeIcon(props: IconProps) {
  return (
    <svg width="25" height="24" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="13" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
      <path d="M13 8V12L15.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
