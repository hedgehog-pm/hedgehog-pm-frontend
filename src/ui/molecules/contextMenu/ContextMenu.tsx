import React from 'react';
import { Menu, MenuProps } from 'react-contexify';
import clsx from 'clsx';

import classes from './ContextMenu.module.scss';

type TProps = MenuProps;

export default function ContextMenu(props: TProps) {
  const { children, className, ...rest } = props;

  return (
    <Menu className={clsx(classes.context_menu, className)} {...rest}>
      {children}
    </Menu>
  );
}
