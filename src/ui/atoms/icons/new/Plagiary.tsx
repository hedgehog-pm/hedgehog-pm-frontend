import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function PlagiaryIcon(props: IconProps) {
  return (
    <svg width="25" height="24" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M21 22V16C21 11.5817 17.4183 8 13 8C8.58172 8 5 11.5817 5 16V22" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M15.2905 11.5C16.2932 11.9059 17.0939 12.7065 17.4998 13.7092"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M3 22H23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M13 2V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 6L20.5 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M4 6L5.5 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M14.5 17.5C14.5 18.3284 13.8284 19 13 19C12.1716 19 11.5 18.3284 11.5 17.5C11.5 16.6716 12.1716 16 13 16C13.8284 16 14.5 16.6716 14.5 17.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M13 19V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
