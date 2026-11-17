import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function UpdateIcon(props: IconProps) {
  return (
    <svg width="25" height="24" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="13" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M16.9775 8.71452L16.5355 8.2621C14.5829 6.26318 11.4171 6.26318 9.46447 8.2621C7.51184 10.261 7.51184 13.5019 9.46447 15.5008C11.4171 17.4997 14.5829 17.4997 16.5355 15.5008C17.671 14.3384 18.1462 12.7559 17.9611 11.242M16.9775 8.71452H14.3258M16.9775 8.71452V6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
