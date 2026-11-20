import React, { type HTMLInputTypeAttribute, type ReactNode } from 'react';
import clsx from 'clsx';

import classes from './InputBordered.module.scss';

type TProps = {
  prefix?: ReactNode;
  suffix?: ReactNode;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  readonly?: boolean;
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
};

export default function InputBordered(props: TProps) {
  const {
    prefix, suffix, type, placeholder, readonly, className, value, onChange,
  } = props;

  return (
    <div className={clsx(classes.bordered_block, className)}>
      {prefix}
      <input
        type={type}
        placeholder={placeholder}
        readOnly={readonly}
        className={classes.input}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
      />
      {suffix}
    </div>
  );
}
