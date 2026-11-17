import React from 'react';
import { Tabs as CuiTabs, TabsProps } from 'antd';
import clsx from 'clsx';

import classes from './Tabs.module.scss';

type TProps = TabsProps;

export default function Tabs(props: TProps) {
  const { className, ...rest } = props;

  return (
    <CuiTabs className={clsx(classes.tabs, className)} {...rest} />
  );
}
