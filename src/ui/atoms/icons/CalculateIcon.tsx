import React from 'react';
import type { IconProps } from './types/iconProps';

const CalculateIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', ...restProps }) => (
  <svg {...restProps} width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M4.65836 16.8629H9.84539M7.25187 19.4565V14.2694M15.6808 4.54358L19.5711 8.43385M15.6808 8.43385L19.5711 4.54358M4.65836 6.48883H9.84539M15.0324 15.5662H20.2195M15.0324 19.4565H20.2195"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default CalculateIcon;
