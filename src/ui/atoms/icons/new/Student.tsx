import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function StudentIcon(props: IconProps) {
  return (
    <svg width="25" height="24" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M4 8C4 5.17157 4 3.75736 4.87868 2.87868C5.75736 2 7.17157 2 10 2H16C18.8284 2 20.2426 2 21.1213 2.87868C22 3.75736 22 5.17157 22 8V16C22 18.8284 22 20.2426 21.1213 21.1213C20.2426 22 18.8284 22 16 22H10C7.17157 22 5.75736 22 4.87868 21.1213C4 20.2426 4 18.8284 4 16V8Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M9 2.5V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M3 12H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M3 16H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M3 8H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.5 6.5H17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.5 10H17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
