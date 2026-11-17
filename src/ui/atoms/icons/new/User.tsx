import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function UserIcon(props: IconProps) {
  return (
    <svg width="25" height="24" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="13" cy="9" r="3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="13" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M18.9691 20C18.81 17.1085 17.9247 15 12.9999 15C8.07521 15 7.18991 17.1085 7.03076 20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
