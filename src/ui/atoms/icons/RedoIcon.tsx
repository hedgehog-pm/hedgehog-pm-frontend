import React from 'react';

import type { IconProps } from './types/iconProps';

const RedoIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', ...restProps }) => (
  <svg {...restProps} width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M14.9387 8H19.9387V3M19.648 16.3569C18.7161 17.7918 17.3488 18.8902 15.7468 19.4907C14.1448 20.0913 12.3923 20.1624 10.7468 19.6937C9.10136 19.225 7.64981 18.2413 6.60472 16.8867C5.55963 15.5321 4.97649 13.878 4.94066 12.1675C4.90483 10.4569 5.41793 8.78001 6.40538 7.38281C7.39282 5.98561 8.80224 4.942 10.4266 4.40479C12.051 3.86757 13.805 3.86499 15.4308 4.39795C17.0566 4.93091 18.4687 5.97095 19.4598 7.36556"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

  </svg>
);

export default RedoIcon;
