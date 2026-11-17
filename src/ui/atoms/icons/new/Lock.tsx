import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function LockIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" fill="none" {...props}>
      <path
        d="M2 16.4746C2 13.6462 2 12.232 2.87868 11.3533C3.75736 10.4746 5.17157 10.4746 8 10.4746H16C18.8284 10.4746 20.2426 10.4746 21.1213 11.3533C22 12.232 22 13.6462 22 16.4746C22 19.303 22 20.7173 21.1213 21.5959C20.2426 22.4746 18.8284 22.4746 16 22.4746H8C5.17157 22.4746 3.75736 22.4746 2.87868 21.5959C2 20.7173 2 19.303 2 16.4746Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M12 14.4746V18.4746" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M6 10.4746V8.47461C6 5.1609 8.68629 2.47461 12 2.47461C15.3137 2.47461 18 5.1609 18 8.47461V10.4746"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
