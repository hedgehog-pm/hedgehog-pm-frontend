import React from 'react';
import { Tooltip as CuiTooltip, type TooltipProps } from 'antd';
import clsx from 'clsx';

import classes from './Tooltip.module.scss';

type TProps = TooltipProps & {
  size?: 'small' | 'medium';
};

export default function Tooltip(props: TProps) {
  const {
    size = 'medium', className, rootClassName, ...rest
  } = props;

  return (
    <CuiTooltip
      {...rest}
      className={className}
      rootClassName={clsx(classes.tooltip, className, rootClassName, {
        [classes.tooltip_size_small]: size === 'small',
      })}
    />
  );
}
