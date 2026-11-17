import React from 'react';
import { Popover as CuiPopover, PopoverProps } from 'antd';
import clsx from 'clsx';

import classes from './Popover.module.scss';

type TProps = PopoverProps;

export default function Popover(props: TProps) {
  const { className, ...rest } = props;

  return (
    <CuiPopover rootClassName={clsx(classes.popover, className)} {...rest} />
  );
}
