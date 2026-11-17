import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function LampIcon(props: IconProps) {
  return (
    <svg width="44" height="57" viewBox="0 0 44 57" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M29 49.125H15M29 49.125C29 47.1628 29 46.1817 29.1066 45.5306C29.4505 43.4313 29.5107 43.2991 30.8737 41.6471C31.2964 41.1348 32.8655 39.7548 36.0035 36.9952C40.2977 33.2187 43 27.7318 43 21.625C43 10.2341 33.598 1 22 1C10.402 1 1 10.2341 1 21.625C1 27.7318 3.70229 33.2187 7.99652 36.9952C11.1345 39.7548 12.7036 41.1348 13.1263 41.6471C14.4893 43.2991 14.5495 43.4313 14.8934 45.5306C15 46.1817 15 47.1628 15 49.125M29 49.125C29 51.6952 29 52.9803 28.4373 53.9375C28.0687 54.5646 27.5385 55.0853 26.9 55.4474C25.9254 56 24.6169 56 22 56C19.3831 56 18.0746 56 17.1 55.4474C16.4615 55.0853 15.9313 54.5646 15.5627 53.9375C15 52.9803 15 51.6952 15 49.125"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M22 42V37" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M27 34C26.002 35.7934 24.1365 37 22 37C19.8635 37 17.998 35.7934 17 34"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
