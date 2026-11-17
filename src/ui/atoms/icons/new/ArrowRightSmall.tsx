import React from 'react';

import type { IconProps } from '../types/iconProps';

export default function ArrowRightSmall(props: IconProps) {
  return (
    <svg width="13" height="10" viewBox="0 0 13 10" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M1.5 5H3.16667M12.1667 5L8.16667 1M12.1667 5L8.16667 9M12.1667 5H5.16667"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
