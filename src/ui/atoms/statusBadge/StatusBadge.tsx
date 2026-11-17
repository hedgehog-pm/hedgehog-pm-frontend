import React from 'react';
import clsx from 'clsx';

import Paragraph from 'ui/atoms/typography/Paragraph';
import Flex from 'ui/atoms/flex/Flex';

import classes from './StatusBadge.module.scss';

export type TStatusBadgeProps = {
  name?: string;
  value?: boolean;
  label?: string;
  className?: string;
  onChange?: (value: boolean) => void;
};

export default function StatusBadge(props: TStatusBadgeProps) {
  const {
    name, value, label, className, onChange,
  } = props;

  return (
    <div className={className}>
      <input hidden name={name} value={`${value}`} onChange={() => {}} />
      <Flex
        align="center"
        gap={4}
        className={clsx(classes.status_badge, {
          [classes.status_badge_active]: value,
        })}
        onClick={() => onChange?.(!value)}
      >
        <div className={clsx(classes.status_badge__point, {
          [classes.status_badge__point_active]: value,
        })}
        >
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg" className={classes.tick}>
            <path
              d="M1.44434 4L3.44434 6L8.44434 1"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <Paragraph>{label}</Paragraph>
      </Flex>
    </div>
  );
}
