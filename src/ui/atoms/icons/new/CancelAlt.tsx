import type { IconProps } from '../types/iconProps';

export default function CancelAltIcon({ size, ...props }: IconProps) {
  return (
    <svg {...props} width={size ?? 11} height={size ?? 10} viewBox="0 0 11 10" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M9.49997 1.00003L1.5 9M1.49997 1L9.49993 8.99997"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
