import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function AddUserIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="10" cy="6" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M21 10H19M19 10H17M19 10L19 8M19 10L19 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M18 16.5C18 18.9853 18 21 10 21C2 21 2 18.9853 2 16.5C2 14.0147 5.58172 12 10 12C14.4183 12 18 14.0147 18 16.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
