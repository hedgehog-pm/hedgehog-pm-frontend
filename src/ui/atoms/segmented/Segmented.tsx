import React from 'react';
import { Segmented as CuiSegmented, SegmentedProps } from 'antd';
import clsx from 'clsx';

import classes from './Segmented.module.scss';

type TProps = {
  value: SegmentedProps['value'];
  options: SegmentedProps['options'];
  className?: string;
  onChange: SegmentedProps['onChange'];
};

export default function Segmented(props: TProps) {
  const {
    value, options, className, onChange,
  } = props;

  return (
    <CuiSegmented
      value={value}
      options={options}
      className={clsx(classes.segmented, className)}
      onChange={onChange}
    />
  );
}
