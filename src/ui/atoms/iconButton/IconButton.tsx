import React from 'react';
import { type ButtonProps } from 'antd/lib/button';
import { Button } from 'antd';
import clsx from 'clsx';

import classes from 'ui/atoms/iconButton/IconButton.module.scss';

type TProps = ButtonProps & {
  variant?: 'default' | 'secondary' | 'accent' | 'danger' | 'ghost' | 'ghost-danger';
  shape?: 'circle';
  withBackground?: boolean;
  transparent?: boolean;
};

export default function IconButton(props: TProps) {
  const {
    variant, shape, withBackground, transparent, className, ...rest
  } = props;

  return (
    <Button
      type="text"
      {...rest}
      className={clsx(classes.icon_button, className, {
        [classes.icon_button_secondary]: variant === 'secondary',
        [classes.icon_button_accent]: variant === 'accent',
        [classes.icon_button_danger]: variant === 'danger',
        [classes.icon_button_ghost]: variant === 'ghost',
        [classes.icon_button_ghost_danger]: variant === 'ghost-danger',
        [classes.icon_button_shape_circle]: shape === 'circle',
        [classes.icon_button_transparent]: transparent,
        [classes.with_background]: withBackground,
      })}
    />
  );
}
